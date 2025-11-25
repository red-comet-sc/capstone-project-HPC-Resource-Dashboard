from typing import Any, Dict

# FIXME: No error handling
def parse_pbs_text_to_snapshot(text: str) -> Dict[str, Any]:
    
    data: Dict[str, Any] = {}
    lines = text.splitlines()


    i = 0
    while i < len(lines):
        line = lines[i]
        line = line.strip()

        # Check if current line is empty
        if not line:
            i += 1
            continue

        # A line is a new key if it contains ' = ' or is the 'Job Id:' line
        if ' = ' in line or line.startswith('Job Id:'):
            if ' = ' in line:
                key, value = [s.strip() for s in line.split('=', 1)]
            else:
                key, value = [s.strip() for s in line.split(':', 1)]

            # Add continuation lines to current key's value
            value_parts = [value]
            while i + 1 < len(lines) and ' = ' not in lines[i+1] and not lines[i+1].strip().startswith('Job Id:'):
                i += 1
                if lines[i].strip(): 
                    value_parts.append(lines[i].strip())

            value_data = "".join(value_parts)

            # Process the complete key-value pair
            # Case 1: Variable_List
            if key == 'Variable_List':
                var_data: Dict[str, Any] = {}
                items = value_data.split(',')
                for item in items:
                    if item.strip() and '=' in item:
                        k_var, v_var = item.split('=', 1)
                        var_data[k_var.strip()] = v_var.strip()
                data['Variable_List'] = var_data
            # Case 2: parent_key.child_key
            elif '.' in key:
                parent_key, child_key = key.split('.', 1)
                if parent_key not in data or not isinstance(data[parent_key], dict):
                    data[parent_key] = {}
                data[parent_key][child_key] = value_data
            else:
                data[key] = value_data
        
        i += 1
    return data



