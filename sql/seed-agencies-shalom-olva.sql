-- ReferGo Bot - Seed dataset (14 agencies: 8 Shalom + 6 Olva Courier across Trujillo and Lima)
-- Coordinates are representative zone/avenue coordinates for Phase 2 Haversine GPS sorting tests.
-- Idempotent: uses a unique index on external_code with ON CONFLICT DO UPDATE.

CREATE UNIQUE INDEX IF NOT EXISTS idx_agencies_external_code
    ON refergo_bot.agencies (external_code)
    WHERE external_code IS NOT NULL;

INSERT INTO refergo_bot.agencies (
    brand, external_code, name, department, province, district, address, reference, lat, lng, active
) VALUES
    -- SHALOM - TRUJILLO
    ('shalom', 'SH-TRU-MANSICHE', 'Shalom Mansiche', 'La Libertad', 'Trujillo', 'Trujillo',
     'Calle Liverpool 329, Urb. Santa Isabel',
     'A 1 cuadra antes de la Iglesia de Mansiche', -8.1008, -79.0366, TRUE),
    ('shalom', 'SH-TRU-LARCO', 'Shalom Av. Larco', 'La Libertad', 'Trujillo', 'Víctor Larco Herrera',
     'Av. Larco 865, Urb. San Andrés V Etapa',
     'Mz. X Lt. 28, sobre Av. Larco', -8.1268, -79.0408, TRUE),
    ('shalom', 'SH-TRU-CHICAGO', 'Shalom América Sur / Chicago', 'La Libertad', 'Trujillo', 'Trujillo',
     'Calle Santa Cruz 389, Urb. Chicago',
     'A media cuadra de Av. América Sur y del Estadio Chan Chan', -8.1225, -79.0242, TRUE),
    ('shalom', 'SH-TRU-MIRAFLORES', 'Shalom América Norte / Miraflores', 'La Libertad', 'Trujillo', 'Trujillo',
     'Av. Hermanos Uceda Meza 269, Urb. Miraflores II Etapa',
     'A 1 cuadra de Av. América Norte, altura Av. Miraflores', -8.0982, -79.0195, TRUE),

    -- SHALOM - LIMA
    ('shalom', 'SH-LIM-LAVICTORIA', 'Shalom La Victoria Matute', 'Lima', 'Lima', 'La Victoria',
     'Av. México 1187, Urb. Matute',
     'A pocos minutos del Estadio Matute y Av. Manco Cápac', -12.0695, -77.0205, TRUE),
    ('shalom', 'SH-LIM-LOSOLIVOS', 'Shalom Los Olivos Izaguirre', 'Lima', 'Lima', 'Los Olivos',
     'Av. Carlos Izaguirre 1042',
     'Cerca del cruce de Av. Carlos Izaguirre con Av. Las Palmeras', -11.9904, -77.0712, TRUE),
    ('shalom', 'SH-LIM-MIRAFLORES', 'Shalom Miraflores Pardo', 'Lima', 'Lima', 'Miraflores',
     'Av. José Pardo 533',
     'A pocas cuadras del Óvalo de Miraflores', -12.1191, -77.0342, TRUE),
    ('shalom', 'SH-LIM-SJL', 'Shalom SJL San Hilarión', 'Lima', 'Lima', 'San Juan de Lurigancho',
     'Av. 13 de Enero 2057, Urb. San Hilarión',
     'Cerca de la Estación Los Postes del Metro de Lima', -11.9958, -77.0079, TRUE),

    -- OLVA COURIER - TRUJILLO
    ('olva', 'OL-TRU-TUPAC', 'Olva Trujillo Túpac Amaru', 'La Libertad', 'Trujillo', 'Trujillo',
     'Av. Túpac Amaru 1675, Urb. Alto Mochica',
     'Oficina principal y almacén sobre Av. Túpac Amaru', -8.0941, -79.0321, TRUE),
    ('olva', 'OL-TRU-MANSICHE', 'Olva Mansiche', 'La Libertad', 'Trujillo', 'Trujillo',
     'Av. Mansiche 1870',
     'Sobre Av. Mansiche, zona comercial', -8.0985, -79.0432, TRUE),
    ('olva', 'OL-TRU-SANTA', 'Olva Av. Santa', 'La Libertad', 'Trujillo', 'Trujillo',
     'Av. Santa 1260',
     'A media cuadra del cruce con Av. América', -8.1021, -79.0268, TRUE),

    -- OLVA COURIER - LIMA
    ('olva', 'OL-LIM-MIRAFLORES', 'Olva Miraflores Espinar', 'Lima', 'Lima', 'Miraflores',
     'Av. Comandante Espinar 659',
     'A 1 cuadra del Tottus de Comandante Espinar', -12.1146, -77.0365, TRUE),
    ('olva', 'OL-LIM-SANISIDRO', 'Olva San Isidro Aramburú', 'Lima', 'Lima', 'San Isidro',
     'Av. Andrés Aramburú 978',
     'Límite con Surquillo, a 1 cuadra de Av. República de Panamá', -12.1026, -77.0221, TRUE),
    ('olva', 'OL-LIM-LOSOLIVOS', 'Olva Los Olivos Izaguirre', 'Lima', 'Lima', 'Los Olivos',
     'Av. Carlos Izaguirre 1006, Urb. Las Palmeras',
     'A 2 cuadras de la Municipalidad de Los Olivos hacia Av. Universitaria', -11.9906, -77.0706, TRUE)
ON CONFLICT (external_code) WHERE external_code IS NOT NULL
DO UPDATE SET
    brand = EXCLUDED.brand,
    name = EXCLUDED.name,
    department = EXCLUDED.department,
    province = EXCLUDED.province,
    district = EXCLUDED.district,
    address = EXCLUDED.address,
    reference = EXCLUDED.reference,
    lat = EXCLUDED.lat,
    lng = EXCLUDED.lng,
    active = EXCLUDED.active,
    updated_at = NOW();
