import pandas as pd
import numpy as np
import io
import base64
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
import re

def analyze_dataframe(df: pd.DataFrame) -> dict:
    """
    Returns a dictionary of basic statistics and cleaning reports.
    """
    stats = {}
    
    # Missing values
    missing = df.isnull().sum().to_dict()
    stats['missing_values'] = {k: v for k, v in missing.items() if v > 0}
    
    # Duplicates
    stats['duplicates'] = int(df.duplicated().sum())
    
    # Shape
    stats['total_rows'] = df.shape[0]
    stats['total_columns'] = df.shape[1]
    
    # Data Types
    stats['data_types'] = {col: str(dtype) for col, dtype in df.dtypes.items()}
    
    # Numeric stats
    numeric_df = df.select_dtypes(include=[np.number])
    stats['numeric_columns'] = list(numeric_df.columns)
    
    num_stats = {}
    for col in numeric_df.columns:
        num_stats[col] = {
            "mean": float(numeric_df[col].mean()) if not pd.isna(numeric_df[col].mean()) else 0,
            "median": float(numeric_df[col].median()) if not pd.isna(numeric_df[col].median()) else 0,
            "min": float(numeric_df[col].min()) if not pd.isna(numeric_df[col].min()) else 0,
            "max": float(numeric_df[col].max()) if not pd.isna(numeric_df[col].max()) else 0,
            "std": float(numeric_df[col].std()) if not pd.isna(numeric_df[col].std()) else 0,
            "sum": float(numeric_df[col].sum()) if not pd.isna(numeric_df[col].sum()) else 0
        }
    stats['numeric_stats'] = num_stats
    
    return stats

def generate_base64_charts(df: pd.DataFrame) -> dict:
    """
    Generates basic default charts (correlation heatmaps, distributions) encoded in base64.
    """
    charts = {}
    numeric_df = df.select_dtypes(include=[np.number])
    
    if len(numeric_df.columns) > 1:
        # Generate heatmap
        plt.figure(figsize=(8, 6))
        sns.heatmap(numeric_df.corr(), annot=True, cmap="coolwarm", fmt=".2f")
        plt.title("Correlation Matrix")
        plt.tight_layout()
        
        buf = io.BytesIO()
        plt.savefig(buf, format='png')
        buf.seek(0)
        charts['heatmap'] = base64.b64encode(buf.read()).decode('utf-8')
        plt.close("all")
        
    return charts

def execute_chart_code(code: str, df) -> str:
    import re, io, base64
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    import pandas as pd
    import numpy as np

    # Extract ```python ... ``` block
    match = re.search(r'```python(.*?)```', code, re.DOTALL)
    if not match:
        # Try without python keyword
        match = re.search(r'```(.*?)```', code, re.DOTALL)
    if not match:
        print("[chart] No code block found in AI response")
        return None

    clean_code = match.group(1).strip()

    # Remove lines that would break execution
    clean_code = clean_code.replace("plt.show()", "")
    clean_code = re.sub(
        r"df\s*=\s*pd\.read_csv\([^\)]+\)", 
        "", 
        clean_code
    )
    clean_code = re.sub(
        r"df\s*=\s*pd\.read_excel\([^\)]+\)", 
        "", 
        clean_code
    )
    
    print(f"[chart] Executing code:\n{clean_code}")

    try:
        plt.close("all")
        local_vars = {
            "df": df.copy(),
            "plt": plt,
            "pd": pd,
            "np": np,
        }
        exec(clean_code, {"__builtins__": __builtins__}, local_vars)

        # Save figure to buffer
        buf = io.BytesIO()
        plt.savefig(buf, format="png", bbox_inches="tight", dpi=130)
        buf.seek(0)
        img_b64 = base64.b64encode(buf.read()).decode("utf-8")
        plt.close("all")
        print("[chart] Chart generated successfully")
        return img_b64

    except Exception as e:
        print(f"[chart] Execution error: {e}")
        plt.close("all")
        return None
