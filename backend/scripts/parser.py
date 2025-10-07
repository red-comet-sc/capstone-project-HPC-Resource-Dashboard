import json
import os

def convert_pbs_to_json(input_filename, output_filename):
    """
    Parses a PBS job snapshot file and converts it to a JSON file.
    Handles multi-line values, dot-notation keys, and the special Variable_List section.

    Args:
        input_filename (str): The name of the input text file.
        output_filename (str): The name of the output JSON file.
    """
    data = {}

    try:
        with open(input_filename, 'r') as f:
            lines = f.readlines()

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
                    var_data = {}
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

    except FileNotFoundError:
        print(f"Error: Input file '{input_filename}' not found.")
        return

    # Write the dictionary to a JSON file
    try:
        with open(output_filename, 'w') as json_file:
            json.dump(data, json_file, indent=4)
        print(f"Successfully converted '{input_filename}' to '{output_filename}'")
    except IOError:
        print(f"Error: Could not write to output file '{output_filename}'.")


if __name__ == "__main__":
    # Get the directory of the script
    script_dir = os.path.dirname(os.path.abspath(__file__))
    backend_root = os.path.abspath(os.path.join(script_dir, ".."))
    
    # Define the specific input file name
    txt_file_name = "pbs_final_snapshot.txt"
    txt_file_path = os.path.join(backend_root, "data", txt_file_name)

    if os.path.exists(txt_file_path):
        json_output_filename = os.path.splitext(txt_file_name)[0] + ".json"
        json_output_path = os.path.join(backend_root, "data", json_output_filename)
        
        convert_pbs_to_json(txt_file_path, json_output_path)
    else:
        print(f"Error: '{txt_file_name}' not found in the directory.")
