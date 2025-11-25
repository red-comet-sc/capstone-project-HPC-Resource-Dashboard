import json
import os
from typing import Any, Dict
from app.adapters.parser import parse_pbs_text_to_snapshot

def parse_pbs_file_to_snapshot(path: str, encoding: str = "utf-8") -> Dict[str, Any]:
    """Read a PBS txt file and return its parsed snapshot dict."""
    with open(path, "r", encoding=encoding) as f:
        return parse_pbs_text_to_snapshot(f.read())


if __name__ == "__main__":
    # Get the directory of the script
    script_dir = os.path.dirname(os.path.abspath(__file__))
    backend_root = os.path.abspath(os.path.join(script_dir, ".."))
    
    # Define the specific input file name
    txt_file_name = "pbs_final_snapshot.txt"
    txt_file_path = os.path.join(backend_root, "data", txt_file_name)

    if os.path.exists(txt_file_path):
        data_json = parse_pbs_file_to_snapshot(txt_file_path)
        print(json.dumps(data_json, indent=2))
    else:
        print(f"Error: '{txt_file_name}' not found in the directory.")