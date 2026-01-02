# CTPVD Map Viewer - Next.js

A modern, responsive web application for viewing Gujarat's Town Planning & Valuation Department (CTPVD) cadastral data.

## Features

✨ **Modern UI/UX**
- Clean, professional design with Tailwind CSS
- Fully responsive (mobile, tablet, desktop)
- Dark mode support
- Smooth animations and transitions

🗺️ **Interactive Map**
- OpenLayers-based map viewer
- Multiple base map options
- Zoom, pan, and full-screen controls
- Feature selection and inspection

📊 **Data Layers**
- Final Plot Boundaries
- TPS (Town Planning Scheme) Boundaries
- Fort Walls
- Real-time WFS data loading

🔍 **Advanced Features**
- Bounding box filtering
- Predefined area quick-select
- Feature info popup
- Data export capabilities
- Search functionality (coming soon)

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Map Library:** OpenLayers 8
- **Icons:** Lucide React
- **Data Source:** WFS (Web Feature Service) from CTPVD GeoServer

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Installation

1. **Clone or extract the project:**
```bash
cd ctpvd-nextjs
```

2. **Install dependencies:**
```bash
npm install
# or
yarn install
```

3. **Run development server:**
```bash
npm run dev
# or
yarn dev
```

4. **Open browser:**
Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### Loading Data

1. **Select a Layer** from the sidebar (Final Plots or TPS Boundaries)
2. **(Optional) Specify Area:**
   - Use predefined areas (Naroda, Vadodara, etc.)
   - Enter custom bounding box: `minLon,minLat,maxLon,maxLat`
   - Leave blank to load entire layer
3. **Click "Load Layer"** button
4. Wait for data to load and display on map

### Interacting with Map

- **Pan:** Click and drag
- **Zoom:** Scroll wheel or +/- buttons
- **Select Feature:** Click on any plot boundary
- **Full Screen:** Click full-screen button
- **View Info:** Click feature then check "Info" tab in sidebar

## Project Structure

```
ctpvd-nextjs/
├── app/
│   ├── globals.css        # Global styles + Tailwind
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page component
├── components/
│   ├── MapViewer.tsx      # OpenLayers map component
│   └── Sidebar.tsx        # Control panel sidebar
├── lib/                   # Utility functions (future)
├── utils/                 # Helper functions (future)
├── public/                # Static assets
├── next.config.js         # Next.js configuration
├── tailwind.config.js     # Tailwind configuration
├── tsconfig.json          # TypeScript configuration
└── package.json           # Dependencies

```

## Configuration

### Map Settings

Edit `app/page.tsx` to change default map settings:

```typescript
<MapViewer
  center={[72.68, 23.08]}  // [longitude, latitude]
  zoom={13}                 // Initial zoom level
  onFeatureClick={handleFeatureClick}
/>
```

### Available Layers

Edit `components/Sidebar.tsx` to modify or add layers:

```typescript
const layerMap: Record<string, string> = {
  'final_plots': 'ctp:final_plot_boundary',
  'tps_boundary': 'ctp:tps_boundary',
  // Add more layers here
}
```

### Styling

Modify `app/globals.css` for custom styles:
- OpenLayers control styles
- Custom scrollbar
- Global color schemes

## Building for Production

```bash
# Build optimized production bundle
npm run build

# Start production server
npm start
```

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import repository in Vercel
3. Deploy (automatic configuration)

### Other Platforms

```bash
npm run build
npm start
```

Then deploy the `.next` folder and `node_modules` to your hosting platform.

## API Endpoints

### WFS Service

**Base URL:** `http://tpvd.openprp.in:80/geoserver/wfs`

**Available Layers:**
- `ctp:final_plot_boundary` - Final plot boundaries
- `ctp:tps_boundary` - TPS boundaries  
- `ctp:fort_wall` - Fort wall data

**Example Request:**
```
http://tpvd.openprp.in:80/geoserver/wfs?
  service=WFS&
  version=2.0.0&
  request=GetFeature&
  typeName=ctp:final_plot_boundary&
  outputFormat=application/json&
  bbox=72.65,23.05,72.70,23.10,EPSG:4326
```

## Customization

### Adding New Layers

1. Add layer definition in `MapViewer.tsx`:
```typescript
const newLayer = new VectorLayer({
  source: new VectorSource(),
  style: newStyle,
  properties: { name: 'new_layer' }
})
```

2. Add UI controls in `Sidebar.tsx`

3. Update layer mapping in WFS loading function

### Changing Styles

Edit `MapViewer.tsx`:

```typescript
const plotStyle = new Style({
  stroke: new Stroke({
    color: '#your-color',
    width: 2,
  }),
  fill: new Fill({
    color: 'rgba(r, g, b, opacity)',
  }),
})
```

## Troubleshooting

### Map Not Loading

- Check browser console for errors
- Verify internet connection
- Check if WFS service is accessible

### CORS Issues

If running locally with different origin:
- Use Next.js API routes as proxy
- Or configure CORS headers on server

### Performance Issues

- Limit bounding box size
- Use `maxFeatures` parameter
- Enable layer caching

## Future Enhancements

- [ ] Search by plot number
- [ ] Measure tools (distance, area)
- [ ] Print/export map
- [ ] Multiple base map layers
- [ ] Draw and annotate tools
- [ ] User authentication
- [ ] Saved searches/bookmarks
- [ ] Advanced filtering
- [ ] Analytics dashboard

## License

This project is for educational and demonstration purposes.

## Credits

- **Map Data:** Gujarat Town Planning & Valuation Department
- **Base Map:** OpenStreetMap contributors
- **Map Library:** OpenLayers
- **Framework:** Next.js by Vercel

## Support

For issues or questions:
1. Check documentation
2. Review browser console
3. Test with different areas/layers

---

Built with ❤️ using Next.js and OpenLayers
