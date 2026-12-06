import get_factions_from_sheets
import process_unit_data
import replace_app_units_with_processed_units
import clean_up

# Centralised script to run all the steps in order.       
if __name__ == "__main__":
    
    # While not public, download sheets to local `raw` and process manually 
    # Horus Heresy Loyal, 1luHfkQdBxB0H2UXt5LdKIMmZ0k1bqsbA_dApwQEdzDI
    # Horus Heresy Traitor, 1RIqsKy5OYvA1Rp_S8rVTsti8nI17ryFTyQEo-8mvM60
    # Horus Heresy Mechanicum, 1kCltdqeMGFfK_NPkitxvu6Lg7NislIO5ZRvlvJ9SEIU
    LOCAL_FILES = {
        "Horus Heresy Loyal": "raw/Horus Heresy Loyal Legions 3.0 draft.xlsx",
        "Horus Heresy Traitor": "raw/Horus Heresy Traitor Legions 3.0 draft.xlsx",
        "Horus Heresy Mechanicum": "raw/Horus Heresy Mechanicum TeCrisis draft.xlsx"
    }

    for k,v in LOCAL_FILES.items():
        clean_up.cleanup_faction(k)
        get_factions_from_sheets.process_sheet(k, v)
        process_unit_data.process_faction(k)
        replace_app_units_with_processed_units.process_faction(k)
        # clean_up.cleanup_faction(k)