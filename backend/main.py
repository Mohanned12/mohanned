from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import io
import json
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from ai_agent import chat_with_fallback, conversation_store
from data_tools import analyze_dataframe, generate_base64_charts, execute_chart_code
from database import get_db, save_dataset, get_all_datasets, get_dataset, delete_dataset, update_dataset_meta, Comparison, User
from auth import get_password_hash, verify_password, create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES, SECRET_KEY, ALGORITHM
from datetime import timedelta
import jwt

app = FastAPI(title="Data Analysis API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalysisRequest(BaseModel):
    data: List[Dict[str, Any]] # JSON payload from frontend
    filename: Optional[str] = None

class FollowupRequest(BaseModel):
    conversation_id: str
    question: str

class SaveDatasetRequest(BaseModel):
    conversation_id: str
    name: str

class CompareRequest(BaseModel):
    dataset_ids: List[int]
    question: Optional[str] = None

class UpdateDatasetRequest(BaseModel):
    name: Optional[str] = None
    tags: Optional[str] = None

class AuthRequest(BaseModel):
    username: str
    password: str

# Global store for conversation dataframes
analysis_store = {}

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Could not validate credentials")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Could not validate credentials")
    user = db.query(User).filter(User.username == username).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

@app.post("/api/analyze")
async def analyze_data(request: AnalysisRequest):
    if not request.data:
        raise HTTPException(status_code=400, detail="No data provided")
    
    # Convert incoming dicts to pandas DataFrame
    df = pd.DataFrame(request.data)
    
    # Generate basic stats and initial charts
    stats = analyze_dataframe(df)
    charts = generate_base64_charts(df)
    
    # Create the initial prompt context
    data_sample = df.head(10).to_string()
    prompt = f"""Voici un jeu de données nommé '{request.filename or 'user_data'}'.

Colonnes : {list(df.columns)}

Échantillon :
{data_sample}

Statistiques :
{stats}

Veuillez analyser ce jeu de données et fournir UNIQUEMENT les sections suivantes :
1. Description
2. Valeurs aberrantes
3. Tendances
4. Corrélations
5. Insights
6. Recommandations

RÈGLES STRICTES — vous DEVEZ les suivre :
- N'incluez AUCUN bloc de code
- N'incluez AUCUN code Python
- N'ajoutez AUCUNE section de Visualisation
- Ne suggérez pas matplotlib ou aucun code de traçage
- N'ajoutez aucune section autre que les 6 listées ci-dessus
- Répondez en texte markdown propre uniquement (pas de code)
- Répondez en FRANÇAIS.
"""
    
    # Talk to AI
    ai_response, model_used, conversation_id = chat_with_fallback(prompt, None)
    
    # Store dataframe and stats for subsequent followups
    analysis_store[conversation_id] = {
        "df": df,
        "preview": request.data[:10],
        "columns": list(df.columns),
        "numeric_columns": stats.get('numeric_columns', []),
        "categorical_columns": [c for c in df.columns if c not in stats.get('numeric_columns', [])],
        "rows": stats.get('total_rows', 0)
    }
    
    return {
        "stats": stats,
        "charts": charts,
        "insights": ai_response,
        "model_used": model_used,
        "conversation_id": conversation_id,
        "columns": list(df.columns),
        "preview": request.data[:10]
    }

@app.post("/api/followup")
async def followup(body: FollowupRequest):
    cid = body.conversation_id
    stored = analysis_store.get(cid, {})
    preview = stored.get("preview", [])
    col_names = stored.get("columns", [])
    num_cols = stored.get("numeric_columns", [])
    cat_cols = stored.get("categorical_columns", [])
    rows = stored.get("rows", 0)

    # Build enriched question with data context
    enriched_question = f"""{body.question}

[DATA CONTEXT — use variable `df` which is already loaded]
- Rows: {rows}
- Columns: {col_names}
- Numeric columns: {num_cols}  
- Categorical columns: {cat_cols}
- Sample rows: {str(preview[:10])}
RULE: Always use `df` directly. Never use pd.read_csv()."""

    ai_response, model_used, conversation_id = chat_with_fallback(enriched_question, cid)
    
    # Always try to execute chart code from the AI reply
    chart_b64 = None
    stored_df = stored.get("df")
    if stored_df is not None:
        chart_b64 = execute_chart_code(ai_response, stored_df)
        print(f"[followup] chart generated: {chart_b64 is not None}")

    return {
        "answer": ai_response,
        "model_used": model_used,
        "conversation_id": cid,
        "chart": chart_b64,
    }

@app.get("/api/history/{conversation_id}")
async def get_history(conversation_id: str):
    from ai_agent import conversation_store
    
    if conversation_id not in conversation_store:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    return {"history": [{"role": m["role"], "content": m["content"]} for m in conversation_store[conversation_id]]}

@app.get("/api/export/pdf/{conversation_id}")
async def export_pdf(conversation_id: str):
    # This will be implemented using fpdf2
    pass

@app.post("/api/auth/signup")
async def signup(req: AuthRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == req.username).first()
    if user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_pw = get_password_hash(req.password)
    new_user = User(username=req.username, password_hash=hashed_pw)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    access_token = create_access_token(
        data={"sub": new_user.username}, 
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {"access_token": access_token, "token_type": "bearer", "username": new_user.username}

@app.post("/api/auth/login")
async def login(req: AuthRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == req.username).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
        
    access_token = create_access_token(
        data={"sub": user.username}, 
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {"access_token": access_token, "token_type": "bearer", "username": user.username}

@app.post("/api/datasets/save")
async def api_save_dataset(req: SaveDatasetRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    cid = req.conversation_id
    if cid not in analysis_store:
        raise HTTPException(status_code=404, detail="Conversation history not found")
    
    stored = analysis_store[cid]
    
    # We reconstruct the profile using what's cached in analysis_store
    profile = {
        "rows": stored.get("rows"),
        "columns": [{"name": c, "type": "numeric" if c in stored.get("numeric_columns",[]) else "categorical"} for c in stored.get("columns",[])],
        "missing_values": stored.get("missing_cells", 0) # Just basic proxy for now
    }
    
    # The 'insights' were the first assistant message in conversation_store
    ai_summary = ""
    if cid in conversation_store:
        for msg in conversation_store[cid]:
            if msg["role"] == "assistant":
                ai_summary = msg["content"]
                break

    charts_dict = stored.get("charts", {})

    dataset = save_dataset(db, current_user.id, req.name, stored.get("preview", []), profile, ai_summary, charts_dict)
    return {"dataset_id": dataset.id, "message": "Saved successfully"}

@app.get("/api/datasets")
async def api_get_datasets(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    datasets = get_all_datasets(db, current_user.id)
    result = []
    for d in datasets:
        cols = json.loads(d.column_names) if d.column_names else []
        result.append({
            "id": d.id,
            "name": d.name,
            "uploaded_at": d.uploaded_at.isoformat(),
            "rows": d.rows,
            "columns": d.columns,
            "column_names": cols,
            "tags": d.tags,
            "has_summary": bool(d.ai_summary)
        })
    return result

@app.get("/api/datasets/{dataset_id}")
async def api_get_dataset(dataset_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    d = get_dataset(db, dataset_id, current_user.id)
    if not d:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    return {
        "id": d.id,
        "name": d.name,
        "uploaded_at": d.uploaded_at.isoformat(),
        "stats": json.loads(d.profile) if d.profile else {},
        "records": json.loads(d.records) if d.records else [],
        "insights": d.ai_summary,
        "charts": json.loads(d.charts) if d.charts else {}
    }

@app.delete("/api/datasets/{dataset_id}")
async def api_delete_dataset(dataset_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if delete_dataset(db, dataset_id, current_user.id):
        return {"message": "deleted"}
    raise HTTPException(status_code=404, detail="Dataset not found")

@app.patch("/api/datasets/{dataset_id}")
async def api_update_dataset(dataset_id: int, req: UpdateDatasetRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    d = update_dataset_meta(db, dataset_id, current_user.id, name=req.name, tags=req.tags)
    if not d:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return {"id": d.id, "name": d.name, "tags": d.tags}

@app.post("/api/datasets/compare")
async def api_compare_datasets(req: CompareRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if len(req.dataset_ids) < 2:
        raise HTTPException(status_code=400, detail="Must provide at least two dataset IDs")
    
    datasets_data = []
    for did in req.dataset_ids:
        ds = get_dataset(db, did, current_user.id)
        if not ds:
            raise HTTPException(status_code=404, detail=f"Dataset {did} not found")
        datasets_data.append(ds)

    prompt = f"Please compare the following datasets based on their profiles.\n\n"
    for i, ds in enumerate(datasets_data):
        prompt += f"--- DATASET {i+1}: {ds.name} ---\n"
        prompt += f"Rows: {ds.rows}, Columns: {ds.columns}\n"
        prompt += f"Columns list: {ds.column_names}\n"
        prompt += f"Types: {ds.column_types}\n\n"
    
    prompt += "Provide: Key differences, which dataset has better quality (more rows/features), common patterns, and recommendations.\n"
    if req.question:
        prompt += f"Also answer this specific question: {req.question}\n"

    ai_response, model_used, cid = chat_with_fallback(prompt, None)
    
    comp = Comparison(
        owner_id=current_user.id,
        name=f"Compare {datasets_data[0].name} and {datasets_data[1].name}",
        dataset_ids=json.dumps(req.dataset_ids),
        comparison_result=ai_response
    )
    db.add(comp)
    db.commit()
    db.refresh(comp)
    
    return {
        "comparison_id": comp.id,
        "datasets": [{"id": ds.id, "name": ds.name, "profile": json.loads(ds.profile) if ds.profile else {}} for ds in datasets_data],
        "ai_comparison": ai_response,
        "charts": {} # Placeholder, maybe explicit comparative charting later
    }

@app.get("/api/comparisons")
async def api_get_comparisons(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    comps = db.query(Comparison).filter(Comparison.owner_id == current_user.id).order_by(Comparison.created_at.desc()).all()
    return [{"id": c.id, "name": c.name, "created_at": c.created_at.isoformat()} for c in comps]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
