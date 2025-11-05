require([
  "esri/WebScene","esri/views/SceneView","esri/widgets/LayerList","esri/widgets/Legend",
  "esri/widgets/Daylight","esri/widgets/DirectLineMeasurement3D","esri/widgets/ElevationProfile",
  "esri/widgets/Bookmarks","esri/Graphic","esri/geometry/Polyline"
], function(WebScene, SceneView, LayerList, Legend, Daylight, DirectLineMeasurement3D, ElevationProfile, Bookmarks, Graphic, Polyline){

  const webscene = new WebScene({ portalItem:{id:"d841bada1a9a4a389a083fbc8102068d"} });
  const view = new SceneView({ container:"viewDiv", map:webscene, qualityProfile:"high", environment:{lighting:{directShadowsEnabled:true}} });

  const layerListWidget = new LayerList({ view });
  const legendWidget = new Legend({ view });
  const daylightWidget = new Daylight({ view });
  const measurementWidget = new DirectLineMeasurement3D({ view });
  const elevationWidget = new ElevationProfile({ view, profiles:[{ type:"ground" }] });

  const panels = {
    btnLayers: { panelId:"layersPanel", widget: layerListWidget },
    btnLegend: { panelId:"legendPanel", widget: legendWidget },
    btnDaylight: { panelId:"daylightPanel", widget: daylightWidget },
    btnMeasurement: { panelId:"measurementPanel", widget: measurementWidget },
    btnElevation: { panelId:"elevationPanel", widget: elevationWidget }
  };

  Object.keys(panels).forEach(btnId => {
    const btn = document.getElementById(btnId);
    const panel = document.getElementById(panels[btnId].panelId);
    const widget = panels[btnId].widget;
    widget.container = panel;
    btn.addEventListener("click", ()=>{
      document.querySelectorAll(".side-panel").forEach(p=>{if(p!==panel)p.classList.remove("open");});
      panel.classList.toggle("open");
      if(btnId==="btnElevation") initElevationDraw();
    });
  });

  const bookmarksPanel = document.getElementById("bookmarksPanel");
  document.getElementById("btnBookmarks").addEventListener("click", ()=>{
    document.querySelectorAll(".side-panel").forEach(p=>{if(p!==bookmarksPanel)p.classList.remove("open");});
    bookmarksPanel.classList.toggle("open");
  });

  const helpPanel = document.getElementById("helpPanel");
  document.getElementById("btnHelp").addEventListener("click", ()=>{
    document.querySelectorAll(".side-panel").forEach(p=>{if(p!==helpPanel)p.classList.remove("open");});
    helpPanel.classList.toggle("open");
  });

  webscene.when(()=>{
    if(webscene.presentation?.slides?.length>0){
      webscene.presentation.slides.forEach(slide=>{
        const div = document.createElement("div");
        div.className="bookmark-item";
        const img = document.createElement("img");
        img.src=slide.thumbnail.url;
        const span = document.createElement("span");
        span.textContent=slide.title.text||"Slide";
        div.appendChild(img); div.appendChild(span);
        div.onclick=()=>{ slide.applyTo(view); bookmarksPanel.classList.remove("open"); };
        bookmarksPanel.appendChild(div);
      });
    }
  });

  function initElevationDraw(){
    view.graphics.removeAll();
    let points=[];
    const clickHandler = view.on("click", async event=>{
      const groundPoint = await view.map.ground.queryElevation(event.mapPoint);
      points.push([groundPoint.x, groundPoint.y, groundPoint.z]);
      if(points.length>1){
        const polyline = new Polyline({ paths:[points], spatialReference:view.spatialReference });
        view.graphics.removeAll();
        view.graphics.add(new Graphic({ geometry: polyline, symbol:{ type:"simple-line", color:[0,150,255], width:3 } }));
        elevationWidget.input = new Graphic({ geometry: polyline });
      }
    });

    const observer = new MutationObserver(()=>{
      if(!document.getElementById("elevationPanel").classList.contains("open")){
        clickHandler.remove(); observer.disconnect();
      }
    });
    observer.observe(document.getElementById("elevationPanel"), { attributes:true, attributeFilter:["class"] });
  }
});
