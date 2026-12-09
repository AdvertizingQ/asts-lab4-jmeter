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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7921646746347941, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.955, 500, 1500, "06 Інтернет-магазин-972"], "isController": false}, {"data": [0.9675925925925926, 500, 1500, "04 Послуги-859"], "isController": false}, {"data": [1.0, 500, 1500, "06 Інтернет-магазин-993"], "isController": false}, {"data": [0.38016528925619836, 500, 1500, "01 Головна-778"], "isController": false}, {"data": [0.9811320754716981, 500, 1500, "04 Послуги-858"], "isController": false}, {"data": [0.12916666666666668, 500, 1500, "02 Тарифи"], "isController": true}, {"data": [0.9587155963302753, 500, 1500, "04 Послуги-857"], "isController": false}, {"data": [0.990990990990991, 500, 1500, "03 Інтернет для дому-846"], "isController": false}, {"data": [0.3902439024390244, 500, 1500, "01 Головна"], "isController": true}, {"data": [0.96875, 500, 1500, "03 Інтернет для дому-845"], "isController": false}, {"data": [0.941747572815534, 500, 1500, "06 Інтернет-магазин-949"], "isController": false}, {"data": [1.0, 500, 1500, "06 Інтернет-магазин-947"], "isController": false}, {"data": [0.9846938775510204, 500, 1500, "06 Інтернет-магазин-1 007"], "isController": false}, {"data": [0.9074074074074074, 500, 1500, "04 Послуги"], "isController": true}, {"data": [0.9642857142857143, 500, 1500, "06 Інтернет-магазин-1 015"], "isController": false}, {"data": [0.9809523809523809, 500, 1500, "05 Підтримка-875"], "isController": false}, {"data": [0.4030612244897959, 500, 1500, "06 Інтернет-магазин"], "isController": true}, {"data": [0.9855769230769231, 500, 1500, "05 Підтримка-876"], "isController": false}, {"data": [0.11440677966101695, 500, 1500, "02 Тарифи-1 056"], "isController": false}, {"data": [0.9553571428571429, 500, 1500, "03 Інтернет для дому"], "isController": true}, {"data": [0.9666666666666667, 500, 1500, "05 Підтримка"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1593, 0, 0.0, 619.2435655994974, 22, 18973, 109.0, 1558.800000000001, 4038.4999999999927, 7644.399999999979, 8.621762779747245, 451.0194061967229, 12.638885247814793], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["06 Інтернет-магазин-972", 100, 0, 0.0, 223.59999999999997, 105, 1247, 121.0, 282.1, 1136.0, 1246.97, 0.6737772627124925, 3.254791609114859, 0.70272862946967], "isController": false}, {"data": ["04 Послуги-859", 108, 0, 0.0, 109.45370370370371, 25, 3048, 29.0, 65.1000000000001, 1046.0, 2868.6299999999933, 0.6643292120317402, 3.9585231554099773, 0.9368079904041337], "isController": false}, {"data": ["06 Інтернет-магазин-993", 99, 0, 0.0, 25.989898989898986, 22, 70, 25.0, 28.0, 31.0, 70.0, 0.6757586927140926, 0.22239324164516525, 0.6743655270064572], "isController": false}, {"data": ["01 Головна-778", 121, 0, 0.0, 3018.8842975206617, 253, 18973, 3203.0, 6189.8, 9815.399999999994, 17557.960000000006, 0.6790618844247897, 46.151227800709364, 0.5848238525397476], "isController": false}, {"data": ["04 Послуги-858", 106, 0, 0.0, 84.48113207547175, 27, 1063, 45.0, 109.3, 158.49999999999974, 1062.6499999999999, 0.6630594564163513, 7.925180523410377, 1.096249667688362], "isController": false}, {"data": ["02 Тарифи", 120, 0, 0.0, 3491.8916666666664, 0, 11812, 3498.5, 6131.6, 9058.849999999988, 11571.96999999999, 0.671640537984071, 279.63990469175894, 0.6314612606832823], "isController": true}, {"data": ["04 Послуги-857", 109, 0, 0.0, 135.4495412844037, 26, 1167, 30.0, 151.0, 1048.0, 1161.8000000000002, 0.6643667792229956, 3.1917771468494385, 1.1756177772969414], "isController": false}, {"data": ["03 Інтернет для дому-846", 111, 0, 0.0, 160.0, 50, 1129, 111.0, 284.59999999999997, 340.4, 1053.6399999999971, 0.6708367328438039, 42.95619069742846, 2.515637748164264], "isController": false}, {"data": ["01 Головна", 123, 0, 0.0, 2969.79674796748, 0, 18973, 3202.0, 6171.6, 9737.799999999997, 17429.320000000032, 0.6863915891918437, 45.89085161734506, 0.5815243909669751], "isController": true}, {"data": ["03 Інтернет для дому-845", 112, 0, 0.0, 163.23214285714275, 28, 3147, 109.0, 156.00000000000003, 1068.9999999999995, 2905.2000000000085, 0.6600737868197409, 8.85568110074671, 1.5272091199949316], "isController": false}, {"data": ["06 Інтернет-магазин-949", 103, 0, 0.0, 351.70873786407765, 93, 6358, 228.0, 511.20000000000005, 1149.1999999999998, 6159.839999999969, 0.6411533290174791, 49.44328496931179, 0.5377209119472387], "isController": false}, {"data": ["06 Інтернет-магазин-947", 101, 0, 0.0, 43.06930693069306, 22, 133, 25.0, 120.8, 127.0, 132.94, 0.6667810977461478, 5.204669252231406, 0.6356804633138361], "isController": false}, {"data": ["06 Інтернет-магазин-1 007", 98, 0, 0.0, 156.6122448979592, 107, 1132, 121.0, 146.00000000000009, 224.8999999999999, 1132.0, 0.6811941750947068, 3.289773072846071, 0.7173065895109999], "isController": false}, {"data": ["04 Послуги", 108, 0, 0.0, 328.80555555555543, 72, 3147, 103.5, 1151.3000000000004, 1220.05, 3063.839999999997, 0.6631381169333546, 14.916823992475225, 3.1846483717810172], "isController": true}, {"data": ["06 Інтернет-магазин-1 015", 98, 0, 0.0, 363.4489795918366, 227, 2438, 299.0, 456.60000000000014, 582.3999999999999, 2438.0, 0.6831172452251498, 26.514822293670708, 0.68397495381988], "isController": false}, {"data": ["05 Підтримка-875", 105, 0, 0.0, 73.64761904761902, 25, 1050, 28.0, 94.0, 102.79999999999995, 1049.76, 0.6686109448427808, 1.6546939373702576, 1.0460104820684912], "isController": false}, {"data": ["06 Інтернет-магазин", 98, 0, 0.0, 1100.1224489795923, 612, 3047, 906.0, 1950.2, 2117.75, 3047.0, 0.6781256054692906, 90.6828047478307, 3.990035867568297], "isController": true}, {"data": ["05 Підтримка-876", 104, 0, 0.0, 61.086538461538474, 25, 1047, 28.0, 45.5, 89.0, 1046.95, 0.6638410866567941, 2.0309064103750702, 1.0917074120410561], "isController": false}, {"data": ["02 Тарифи-1 056", 118, 0, 0.0, 3551.076271186441, 775, 11812, 3541.0, 6166.200000000002, 9129.0, 11594.830000000002, 0.6576050914238265, 278.43681056828507, 0.6287445263432142], "isController": false}, {"data": ["03 Інтернет для дому", 112, 0, 0.0, 321.8035714285714, 82, 3455, 221.5, 448.7, 1249.0999999999997, 3206.8300000000086, 0.6629023284444288, 50.96274933746759, 3.9974418425281435], "isController": true}, {"data": ["05 Підтримка", 105, 0, 0.0, 134.15238095238098, 50, 1144, 57.0, 128.8, 1070.7, 1144.0, 0.6728871343979903, 3.7042524364121654, 2.1487454059431954], "isController": true}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1593, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
