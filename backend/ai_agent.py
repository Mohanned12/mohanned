import os
from azure.ai.inference import ChatCompletionsClient
from azure.core.credentials import AzureKeyCredential
from azure.core.exceptions import HttpResponseError
from dotenv import load_dotenv
import uuid
from typing import Tuple, Optional

load_dotenv()

token = os.environ.get("GITHUB_MODELS_TOKEN")
endpoint = "https://models.inference.ai.azure.com"

MODELS = [
    "gpt-4o",
    "Meta-Llama-3.3-70B-Instruct",
    "Phi-4",
    "Mistral-large-2407",
    "DeepSeek-R1",
    "gpt-4o-mini",
]

# Simple in-memory storage for conversations
conversation_store = {}

SYSTEM_PROMPT = """Tu es un expert en analyse de données.
L'utilisateur a déjà importé un jeu de données. Les données sont disponibles 
dans un DataFrame pandas appelé `df` et sont déjà chargées en mémoire.

RÈGLES IMPORTANTES :
- Ne dis JAMAIS que tu ne peux pas créer de graphique
- Ne demande JAMAIS plus de données : tu les as déjà
- N'utilise JAMAIS pd.read_csv() dans ton code : utilise directement `df`
- Génère TOUJOURS un code Python fonctionnel en utilisant la variable `df`
- Lorsqu'on te demande un graphique, fournis TOUJOURS immédiatement le code matplotlib
- Les données t'ont déjà été fournies dans cette conversation
- Tu dois TOUJOURS répondre en français.

RÈGLES IMPORTANTES POUR L'ANALYSE INITIALE :
- N'inclus jamais de code Python dans l'analyse initiale
- N'ajoute jamais de section Visualisation ou Code
- N'utilise jamais de blocs de code markdown (``` ```) dans l'analyse
- Fournis uniquement des insights sous forme de texte
- L'utilisateur demandera des graphiques séparément si nécessaire

When generating chart code:
- NEVER say "Here is the Python code" or "Below is the Python code"
- NEVER provide a title like "Visualization of ...". 
- Just provide the ```python block and any actual data analysis/insights.
- Use `df` as the DataFrame variable (already loaded)
- Use matplotlib and pandas only
- End with plt.tight_layout() but NOT plt.show()
- Wrap code in ```python blocks"""


def get_client() -> ChatCompletionsClient:
    return ChatCompletionsClient(
        endpoint=endpoint,
        credential=AzureKeyCredential(token)
    )

def chat_with_fallback(user_message: str, conversation_id: Optional[str] = None) -> Tuple[str, str, str]:
    """
    Sends the user message to the AI, using fallback logic if rate limits are hit.
    Returns: (ai_response, model_used, conversation_id)
    """
    if not token or token == "your_github_token_here":
        return "Warning: GITHUB_MODELS_TOKEN not properly configured in .env", "none", conversation_id or str(uuid.uuid4())
        
    client = get_client()
    
    if not conversation_id or conversation_id not in conversation_store:
        conversation_id = str(uuid.uuid4())
        conversation_store[conversation_id] = [
            {"role": "system", "content": SYSTEM_PROMPT}
        ]
        
    history = conversation_store[conversation_id]
    history.append({"role": "user", "content": user_message})

    response_text = "Error reaching AI models."
    model_used = None

    for model_name in MODELS:
        try:
            response = client.complete(
                messages=history,
                model=model_name,
                max_tokens=2048,
                temperature=0.3
            )
            response_text = response.choices[0].message.content
            model_used = model_name
            break
        except HttpResponseError as e:
            if e.status_code == 429: # Rate limit
                print(f"Rate limit hit for {model_name}, trying next model...")
                continue
            else:
                print(f"Error with {model_name}: {str(e)}")
                # Still try the next model on other errors just in case, or decide to break here
                continue
        except Exception as e:
            print(f"General error with {model_name}: {str(e)}")
            continue

    if model_used:
        history.append({"role": "assistant", "content": response_text})
    else:
        # If all failed, pop the user message so it doesn't taint history
        history.pop()

    return response_text, model_used or "None", conversation_id
