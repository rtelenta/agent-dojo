DEFAULT_LANE = "action"

GENRE_LANE_MAP: dict[str, str] = {
    "Action": "action",
    "Sci-Fi": "action",
    "Sports": "action",
    "Adventure": "adventure",
    "Comedy": "adventure",
    "Fantasy": "adventure",
    "Romance": "romance",
    "Drama": "romance",
    "Slice of Life": "romance",
    "Mystery": "thriller",
    "Psychological": "thriller",
    "Thriller": "thriller",
    "Horror": "thriller",
    "Supernatural": "thriller",
}

LANE_GENRES: dict[str, list[str]] = {}
for genre, lane in GENRE_LANE_MAP.items():
    LANE_GENRES.setdefault(lane, []).append(genre)


def classify_lane(genres: list[str]) -> str:
    for genre in genres:
        lane = GENRE_LANE_MAP.get(genre)
        if lane:
            return lane
    return DEFAULT_LANE
