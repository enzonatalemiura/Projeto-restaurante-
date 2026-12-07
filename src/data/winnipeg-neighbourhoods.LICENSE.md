# Winnipeg neighbourhood data

Source: City of Winnipeg, [Neighbourhoods](https://data.winnipeg.ca/resource/8k6x-xxsy.json).
Snapshot retrieved December 7, 2026. Includes neighbourhood identifiers and names only.
The backend refreshes this snapshot from the public API. The source and snapshot are not included in browser code.

Contains information licensed under the [Open Government Licence – Winnipeg](https://data.winnipeg.ca/open-data-licence).

# Winnipeg streets

Source: City of Winnipeg, [Addresses](https://data.winnipeg.ca/City-Planning/Addresses/cam2-ii3u).
Street index retrieved December 7, 2026: 4,589 distinct street names, types and directions.
Used only on the backend for street suggestions, including Roy Avenue and Ottawa Avenue.

Contains information licensed under the [Open Government Licence – Winnipeg](https://data.winnipeg.ca/open-data-licence).

# Winnipeg neighbourhood boundaries

`winnipeg-boundaries.json` contains the 237 official neighbourhood MultiPolygons
from the same City of Winnipeg Neighbourhoods dataset, retrieved December 7, 2026.
Used only on the backend to resolve GPS coordinates to neighbourhood names.
Contains information licensed under the Open Government Licence – Winnipeg.

# Winnipeg address suggestions

`winnipeg-addresses.json` contains 232,844 distinct public street addresses from
the City of Winnipeg [Addresses dataset](https://data.winnipeg.ca/City-Planning/Addresses/cam2-ii3u),
retrieved December 7, 2026. Only street address strings are included (no residents,
unit details or user locations). This server-only index supports instant house-number
suggestions without a live upstream dependency. Refresh the snapshot when updating city data.

Contains information licensed under the Open Government Licence – Winnipeg.

# Winnipeg street geometry

`winnipeg-roads.json` contains 17,772 STREET segments from the City of Winnipeg
[Road Network](https://data.winnipeg.ca/resource/ngsx-caav.json), retrieved December 7, 2026.
The backend uses the road geometry to identify the closest street within 100 metres;
GPS fixes with reported accuracy worse than 100 metres retain the neighbourhood label.
Contains information licensed under the Open Government Licence – Winnipeg.
