from pydantic import BaseModel

#inpout x la creazipne (nome)
class PortfolioCreate(BaseModel):

    name: str


class PortfolioUpdate(BaseModel):#per la modifica

    name: str


class PortfolioResponse(BaseModel): #risposta del back

    id: int

    name: str

    user_id: int

    class Config:
        from_attributes = True