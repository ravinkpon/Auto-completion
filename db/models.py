from pydantic import BaseModel

class SuggestionSchema(BaseModel):
    """
    Pydantic schema representation for the `suggestions` table.
    
    Database Table: suggestions
    - id: SERIAL PRIMARY KEY
    - text: VARCHAR(255) NOT NULL UNIQUE
    """
    id: int
    text: str

    class Config:
        from_attributes = True
