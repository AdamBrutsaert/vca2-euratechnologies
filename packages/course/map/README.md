# Maps

`world.svg` is built from [Natural Earth](https://www.naturalearthdata.com/) 1:50m Cultural Vectors, Admin 0 – Countries (file `geojson/ne_50m_admin_0_countries.geojson` of [nvkelso/natural-earth-vector](https://github.com/nvkelso/natural-earth-vector) at commit `9380cca83db5f9aef52d5e762765100745f84b27`, May 2022). Natural Earth is in the public domain: no permission is needed to use it, and no credit is required.

The 1:50m scale has a shape for every Course country, microstates and small island states included. To rebuild the map, download that file and run, from `packages/course`:

```sh
node scripts/build-world-map.ts path/to/ne_50m_admin_0_countries.geojson
vp fmt src/worldMapData.ts
```

The script projects the shapes with the Miller projection, drops Antarctica, simplifies the outlines and writes `world.svg` and `src/worldMapData.ts`. Each Course country's `<path>` has its ISO 3166-1 alpha-2 code as `id`; land outside the Course is one `land` path, and an empty `frames` path keeps the sprite shaped like the Atlas maps'. Following the UN, Somaliland is drawn as part of Somalia and Northern Cyprus as part of Cyprus.

## Atlas maps

The maps of the Atlas Courses (`fr-departements.svg`, `fr-regions.svg`, `us.svg`, `ca.svg`, `de.svg`, `es.svg`, `it.svg`, `ch.svg`, `au.svg`, `br.svg`, `mx.svg` and `physical.svg`) are built from Natural Earth too, at commit `ca96624a56bd078437bca8184e78163e5039ad19` of the same repository, from these files of its `geojson` folder:

- `ne_10m_admin_1_states_provinces` and `ne_10m_admin_0_countries`, for the country maps;
- `ne_50m_land`, `ne_50m_geography_marine_polys`, `ne_50m_geography_regions_polys` and `ne_50m_rivers_lake_centerlines`, for the physical map.

To rebuild them, download those files into one folder, put [mapshaper](https://github.com/mbloch/mapshaper) on the `PATH` (it merges provinces into the regions some Courses ask about) and run, from `packages/course`:

```sh
node scripts/build-atlas-maps.ts path/to/folder
vp fmt src/atlasMapsData.ts
```

Each country is projected on its own, with a Lambert conformal conic projection, and far-away parts (the overseas départements, Alaska, Hawaii, the Canary Islands) are drawn in framed insets. Each sprite has a `land` path for the land around the places, a `frames` path for the insets, and a `places` group with one `<path>` per place, its ISO 3166-2 code as `id`. The physical map is a world map whose places are oceans and seas, mountain ranges, and rivers (open lines). Washington, D.C. is drawn as part of Maryland; Ceuta and Melilla as land around Spain's places.
