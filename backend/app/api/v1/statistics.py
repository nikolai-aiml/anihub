from typing import Annotated

from fastapi import APIRouter, Query

from app.api.deps import CurrentUser, DbSession
from app.schemas.statistics import UserStatistics, YearlyStatistics
from app.services.statistics import StatisticsService

router = APIRouter(prefix="/users/me/statistics", tags=["statistics"])


@router.get("", response_model=UserStatistics)
async def get_statistics(
    current_user: CurrentUser,
    db: DbSession,
) -> UserStatistics:
    """Персональная статистика: рейтинги, жанры, активность."""
    return await StatisticsService(db).get_user_statistics(current_user.id)

@router.get("/yearly", response_model=YearlyStatistics)
async def get_yearly_statistics(
    current_user: CurrentUser,
    db: DbSession,
    year: Annotated[int, Query(ge=1900, le=9998)],
) -> YearlyStatistics:
    return await StatisticsService(db).get_yearly_statistics(current_user.id, year)
