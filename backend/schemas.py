from pydantic import BaseModel, ConfigDict, Field, HttpUrl, TypeAdapter, model_validator
from datetime import datetime
from typing import Literal, Optional

class LoginRequest(BaseModel):
    user_id: int
    password: str

class TokenResponse(BaseModel):
    message: str
    access_token: str
    token_type: str

class UserResponse(BaseModel):
    id: int
    about_me: Optional[str] = None
    about_this_web_img: Optional[str] = None
    about_this_web: Optional[str] = None
    skill: Optional[str] = None
    architecture: Optional[str] = None

    class Config:
        from_attributes = True

class GuestbookCreate(BaseModel):
    name: str
    user_pw: str
    content: str

class GuestbookResponse(BaseModel):
    guest_id: int
    name: str
    content: str
    created_at: Optional[datetime] = None
    reply: Optional[str] = None

    class Config:
        from_attributes = True

class ProjectLink(BaseModel):
    type: Literal["live", "github", "ios", "android"]
    url: str


http_url = TypeAdapter(HttpUrl)


class ProjectLinkInput(ProjectLink):
    model_config = ConfigDict(str_strip_whitespace=True)

    @model_validator(mode="after")
    def validate_url(self):
        # Validate without normalizing, so URL spelling and encoding are retained.
        http_url.validate_python(self.url)
        if self.type in ("ios", "android") and len(self.url) > 255:
            raise ValueError("Store links must fit in the legacy 255-character fields")
        return self


class PortfolioCreate(BaseModel):
    title: str
    story: Optional[str] = None
    ios_link: Optional[str] = Field(default=None, max_length=255)
    android_link: Optional[str] = Field(default=None, max_length=255)
    project_links: list[ProjectLinkInput] = Field(default_factory=list)
    skill: Optional[str] = None
    image_url: Optional[str] = None

class PortfolioResponse(BaseModel):
    number: int
    title: str
    story: Optional[str] = None
    ios_link: Optional[str] = None
    android_link: Optional[str] = None
    project_links: list[ProjectLink] = Field(default_factory=list)
    skill: Optional[str] = None
    created_at: Optional[datetime] = None
    image_url: Optional[str] = None

    class Config:
        from_attributes = True

class GuestbookUpdate(BaseModel):
    user_pw: str
    content: str
