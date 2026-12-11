from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

import models
import schemas
from database import get_db
from .auth import get_current_admin

router = APIRouter(prefix="/portfolio", tags=["Portfolio"])

STORE_FIELDS = {"ios": "ios_link", "android": "android_link"}


def apply_project_links(project: models.Portfolio, payload: schemas.PortfolioCreate):
    if "project_links" in payload.model_fields_set:
        links = [link.model_dump() for link in payload.project_links]
    else:
        links = list(project.project_links or [])
        for link_type, field in STORE_FIELDS.items():
            if field not in payload.model_fields_set:
                continue
            url = getattr(payload, field)
            index = next((i for i, link in enumerate(links) if link["type"] == link_type), None)
            if url and url.strip():
                entry = {"type": link_type, "url": url}
                if index is None:
                    links.append(entry)
                else:
                    links[index] = entry
            elif index is not None:
                links.pop(index)

    project.project_links = links
    for link_type, field in STORE_FIELDS.items():
        primary_url = next((link["url"] for link in links if link["type"] == link_type), None)
        setattr(project, field, primary_url)


@router.get("/", response_model=list[schemas.PortfolioResponse])
def get_portfolios(db: Session = Depends(get_db)):
    return db.query(models.Portfolio).order_by(models.Portfolio.created_at.desc()).all()


@router.post("/", response_model=schemas.PortfolioResponse)
def create_portfolio(
    payload: schemas.PortfolioCreate,
    db: Session = Depends(get_db),
    admin_id: str = Depends(get_current_admin),
):
    project = models.Portfolio(
        user_id=1,
        title=payload.title,
        story=payload.story,
        image_url=payload.image_url,
        skill=payload.skill,
    )
    apply_project_links(project, payload)
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


@router.delete("/{number}")
def delete_portfolio(
    number: int,
    db: Session = Depends(get_db),
    admin_id: str = Depends(get_current_admin),
):
    target = db.query(models.Portfolio).filter(models.Portfolio.number == number).first()
    if not target:
        raise HTTPException(status_code=404, detail="Portfolio not found.")

    db.delete(target)
    db.commit()
    return {"message": "Portfolio entry successfully deleted."}


@router.put("/{number}", response_model=schemas.PortfolioResponse)
def update_portfolio(
    number: int,
    payload: schemas.PortfolioCreate,
    db: Session = Depends(get_db),
    admin_id: str = Depends(get_current_admin),
):
    target = db.query(models.Portfolio).filter(models.Portfolio.number == number).with_for_update().first()
    if not target:
        raise HTTPException(status_code=404, detail="Portfolio not found.")

    target.title = payload.title
    target.story = payload.story
    target.image_url = payload.image_url
    target.skill = payload.skill
    apply_project_links(target, payload)
    db.commit()
    db.refresh(target)
    return target
