/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8113897596656218, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9761904761904762, 500, 1500, "06 Інтернет-магазин-972"], "isController": false}, {"data": [1.0, 500, 1500, "04 Послуги-859"], "isController": false}, {"data": [1.0, 500, 1500, "06 Інтернет-магазин-993"], "isController": false}, {"data": [0.31, 500, 1500, "01 Головна-778"], "isController": false}, {"data": [0.9565217391304348, 500, 1500, "04 Послуги-858"], "isController": false}, {"data": [0.21, 500, 1500, "02 Тарифи"], "isController": true}, {"data": [1.0, 500, 1500, "04 Послуги-857"], "isController": false}, {"data": [1.0, 500, 1500, "03 Інтернет для дому-846"], "isController": false}, {"data": [0.31, 500, 1500, "01 Головна"], "isController": true}, {"data": [0.9795918367346939, 500, 1500, "03 Інтернет для дому-845"], "isController": false}, {"data": [0.9886363636363636, 500, 1500, "06 Інтернет-магазин-949"], "isController": false}, {"data": [1.0, 500, 1500, "06 Інтернет-магазин-947"], "isController": false}, {"data": [0.9875, 500, 1500, "06 Інтернет-магазин-1 007"], "isController": false}, {"data": [0.9565217391304348, 500, 1500, "04 Послуги"], "isController": true}, {"data": [0.95, 500, 1500, "06 Інтернет-магазин-1 015"], "isController": false}, {"data": [1.0, 500, 1500, "05 Підтримка-875"], "isController": false}, {"data": [0.4375, 500, 1500, "06 Інтернет-магазин"], "isController": true}, {"data": [1.0, 500, 1500, "05 Підтримка-876"], "isController": false}, {"data": [0.21, 500, 1500, "02 Тарифи-1 056"], "isController": false}, {"data": [0.9795918367346939, 500, 1500, "03 Інтернет для дому"], "isController": true}, {"data": [1.0, 500, 1500, "05 Підтримка"], "isController": true}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 677, 0, 0.0, 553.5642540620386, 22, 12382, 94.0, 1318.2000000000023, 3638.3000000000006, 6542.32, 3.802025125938572, 198.1542457058738, 5.681719961825309], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["06 Інтернет-магазин-972", 42, 0, 0.0, 180.00000000000003, 108, 1234, 119.5, 200.2000000000001, 1021.6500000000011, 1234.0, 0.2797053770028903, 1.3511419013638968, 0.30236380179544214], "isController": false}, {"data": ["04 Послуги-859", 46, 0, 0.0, 32.782608695652186, 26, 87, 30.0, 38.70000000000004, 53.949999999999996, 87.0, 0.2907638239235417, 1.731743508381583, 0.4100224235796819], "isController": false}, {"data": ["06 Інтернет-магазин-993", 41, 0, 0.0, 25.902439024390244, 22, 31, 25.0, 28.800000000000004, 30.799999999999997, 31.0, 0.27674093673432193, 0.091075874686979, 0.28596255855433234], "isController": false}, {"data": ["01 Головна-778", 50, 0, 0.0, 2843.860000000001, 237, 7759, 3187.0, 6047.599999999999, 6724.5999999999985, 7759.0, 0.28453711502128337, 19.328672911782114, 0.25458291482666], "isController": false}, {"data": ["04 Послуги-858", 46, 0, 0.0, 127.08695652173913, 29, 1066, 34.0, 383.40000000000407, 1047.65, 1066.0, 0.28970538222216624, 3.461832939580683, 0.4789757930684838], "isController": false}, {"data": ["02 Тарифи", 50, 0, 0.0, 3353.8, 696, 12382, 3493.5, 6471.3, 8618.099999999988, 12382.0, 0.28639672820377704, 121.20706689296782, 0.28281676910122977], "isController": true}, {"data": ["04 Послуги-857", 48, 0, 0.0, 45.8125, 27, 128, 30.5, 107.4, 114.1, 128.0, 0.29369114704748617, 1.4103652133543811, 0.519695662548872], "isController": false}, {"data": ["03 Інтернет для дому-846", 48, 0, 0.0, 101.29166666666666, 55, 260, 92.0, 178.40000000000003, 231.1, 260.0, 0.2921218391504123, 18.71042994781365, 1.0954568968140461], "isController": false}, {"data": ["01 Головна", 50, 0, 0.0, 2843.860000000001, 237, 7759, 3187.0, 6047.599999999999, 6724.5999999999985, 7759.0, 0.2819697277300309, 19.154269691355935, 0.25228580522095145], "isController": true}, {"data": ["03 Інтернет для дому-845", 49, 0, 0.0, 132.7959183673469, 30, 1091, 109.0, 147.0, 628.5, 1091.0, 0.2937368118166123, 3.9403561596309706, 0.6814558218336371], "isController": false}, {"data": ["06 Інтернет-магазин-949", 44, 0, 0.0, 231.72727272727272, 71, 1215, 198.5, 365.0, 417.75, 1215.0, 0.2887082275283295, 22.270799910434835, 0.25003096231701477], "isController": false}, {"data": ["06 Інтернет-магазин-947", 43, 0, 0.0, 46.90697674418603, 22, 131, 25.0, 123.80000000000001, 130.39999999999998, 131.0, 0.281649549360721, 2.1984617656643, 0.2794363693080591], "isController": false}, {"data": ["06 Інтернет-магазин-1 007", 40, 0, 0.0, 157.22499999999994, 108, 1184, 121.0, 167.9, 294.89999999999947, 1184.0, 0.27987489592152304, 1.351544297199152, 0.30501990610197244], "isController": false}, {"data": ["04 Послуги", 46, 0, 0.0, 204.80434782608697, 86, 1201, 98.0, 496.3000000000037, 1109.95, 1201.0, 0.2917448881221777, 6.624654097985058, 1.4100053235514232], "isController": true}, {"data": ["06 Інтернет-магазин-1 015", 40, 0, 0.0, 346.79999999999995, 229, 1364, 269.5, 496.59999999999985, 1268.0999999999967, 1364.0, 0.28063479590834467, 10.892686131028388, 0.2913230352056352], "isController": false}, {"data": ["05 Підтримка-875", 45, 0, 0.0, 34.044444444444444, 25, 104, 29.0, 55.0, 84.89999999999984, 104.0, 0.2894300158221742, 0.7162387926266095, 0.4527996927217998], "isController": false}, {"data": ["06 Інтернет-магазин", 40, 0, 0.0, 984.6, 604, 3057, 854.0, 1809.3, 1991.7999999999993, 3057.0, 0.28214514957219744, 37.73688620204415, 1.7192668987310524], "isController": true}, {"data": ["05 Підтримка-876", 45, 0, 0.0, 31.777777777777782, 26, 73, 29.0, 32.4, 70.0, 73.0, 0.2884911272951072, 0.8821705571565032, 0.4744326741845317], "isController": false}, {"data": ["02 Тарифи-1 056", 50, 0, 0.0, 3353.8, 696, 12382, 3493.5, 6471.3, 8618.099999999988, 12382.0, 0.2867745321273508, 121.3669587525021, 0.28318985047575895], "isController": false}, {"data": ["03 Інтернет для дому", 49, 0, 0.0, 232.02040816326527, 88, 1189, 204.0, 338.0, 730.0, 1189.0, 0.29593660917041115, 22.537799862298886, 1.7736733244854328], "isController": true}, {"data": ["05 Підтримка", 45, 0, 0.0, 65.82222222222224, 53, 135, 58.0, 98.6, 126.39999999999999, 135.0, 0.2894653895882516, 1.6014760624183868, 0.9288899122919869], "isController": true}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 677, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
