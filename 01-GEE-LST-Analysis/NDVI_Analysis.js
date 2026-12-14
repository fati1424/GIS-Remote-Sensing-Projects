Map.centerObject(roi,12);
var landsat= ee.ImageCollection("LANDSAT/LC08/C02/T1_L2");
    landsat=landsat
    .filterBounds(roi)
    .filterDate('2022-01-01','2025-01-01');
print(landsat.size());
var vislandsat = {min:8931.236551724138 , max:14355.004827586206 ,bands:['SR_B4','SR_B3','SR_B2']};
Map.addLayer(landsat.median().clip(roi),vislandsat,'landsat');
function calNDVI(image) {
  var red = image.select('SR_B4').multiply(0.0000275).add(-0.2);
  var nir = image.select('SR_B5').multiply(0.0000275).add(-0.2);
  var ndvi = nir.subtract(red).divide(nir.add(red)).rename('NDVI');
  return ndvi.copyProperties(image,['system:time_start']);
}
var ndvicoll = landsat.map(calNDVI);
print(ndvicoll)
Map.addLayer(ndvicoll.median().clip(roi),{min:-1,max:0.7},'ndvi');
var chart = ui.Chart.image.series({
  imageCollection: ndvicoll,
  region: roi,
  reducer: ee.Reducer.mean(),
  scale: 30,
  xProperty:'system:time_start'
});
  chart=chart.setOptions({
    title: 'landsat8/ndvi/timeserise',
    hAxis:{
      title: 'Date',
      format: 'yyyy-MM'
    },
     vAxis:{
      title: 'mean-ndvi',
    }
  });
print(chart);
