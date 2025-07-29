<script>
	import { Map, ImageOverlay } from 'sveaflet';
    import L from 'leaflet'
</script>

<div class="w-full h-screen">
    <Map options={{
        crs: L.CRS.Simple,
        center: [428, 761], // Half of your image dimensions (856/2, 1522/2)
        zoom: 0,
        maxBounds: [[0, 0], [856, 1522]], // Prevent panning outside image
        maxBoundsViscosity: 1.0 // Make bounds strict
    }}>
        <ImageOverlay
            url="/map.png",
            bounds={L.latLngBounds([0, 0], [856, 1522])}
        />
    </Map>
</div>