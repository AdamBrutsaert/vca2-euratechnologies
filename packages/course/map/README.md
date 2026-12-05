# World map

`world.svg` is built from [Natural Earth](https://www.naturalearthdata.com/) 1:50m Cultural Vectors, Admin 0 – Countries (file `geojson/ne_50m_admin_0_countries.geojson` of [nvkelso/natural-earth-vector](https://github.com/nvkelso/natural-earth-vector) at commit `9380cca83db5f9aef52d5e762765100745f84b27`, May 2022). Natural Earth is in the public domain: no permission is needed to use it, and no credit is required.

The 1:50m scale has a shape for every Course country, microstates and small island states included. To rebuild the map, download that file and run, from `packages/course`:

```sh
node scripts/build-world-map.ts path/to/ne_50m_admin_0_countries.geojson
vp fmt src/worldMapData.ts
```

The script projects the shapes with the Miller projection, drops Antarctica, simplifies the outlines and writes `world.svg` and `src/worldMapData.ts`. Each Course country's `<path>` has its ISO 3166-1 alpha-2 code as `id`; land outside the Course is one `other` path. Following the UN, Somaliland is drawn as part of Somalia and Northern Cyprus as part of Cyprus.
