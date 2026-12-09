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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7393617021276596, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "06 Інтернет-магазин-972"], "isController": false}, {"data": [1.0, 500, 1500, "04 Послуги-859"], "isController": false}, {"data": [1.0, 500, 1500, "06 Інтернет-магазин-993"], "isController": false}, {"data": [0.2, 500, 1500, "01 Головна-778"], "isController": false}, {"data": [1.0, 500, 1500, "04 Послуги-858"], "isController": false}, {"data": [0.0, 500, 1500, "02 Тарифи"], "isController": true}, {"data": [1.0, 500, 1500, "04 Послуги-857"], "isController": false}, {"data": [0.9, 500, 1500, "03 Інтернет для дому-846"], "isController": false}, {"data": [0.2, 500, 1500, "01 Головна"], "isController": true}, {"data": [1.0, 500, 1500, "03 Інтернет для дому-845"], "isController": false}, {"data": [0.875, 500, 1500, "06 Інтернет-магазин-949"], "isController": false}, {"data": [1.0, 500, 1500, "06 Інтернет-магазин-947"], "isController": false}, {"data": [1.0, 500, 1500, "06 Інтернет-магазин-1 007"], "isController": false}, {"data": [1.0, 500, 1500, "04 Послуги"], "isController": true}, {"data": [0.5, 500, 1500, "06 Інтернет-магазин-1 015"], "isController": false}, {"data": [1.0, 500, 1500, "05 Підтримка-875"], "isController": false}, {"data": [0.375, 500, 1500, "06 Інтернет-магазин"], "isController": true}, {"data": [1.0, 500, 1500, "05 Підтримка-876"], "isController": false}, {"data": [0.0, 500, 1500, "02 Тарифи-1 056"], "isController": false}, {"data": [0.8, 500, 1500, "03 Інтернет для дому"], "isController": true}, {"data": [1.0, 500, 1500, "05 Підтримка"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 66, 0, 0.0, 661.3030303030304, 25, 5527, 122.5, 3237.7000000000003, 4115.7, 5527.0, 0.37170533904032443, 19.733871869016106, 0.5473556913860104], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["06 Інтернет-магазин-972", 4, 0, 0.0, 181.75, 142, 253, 166.0, 253.0, 253.0, 253.0, 0.03367938905588253, 0.16264119031380772, 0.0338602842119444], "isController": false}, {"data": ["04 Послуги-859", 5, 0, 0.0, 68.0, 32, 103, 75.0, 103.0, 103.0, 103.0, 0.031239847049708846, 0.18601742519618625, 0.04405306556619099], "isController": false}, {"data": ["06 Інтернет-магазин-993", 4, 0, 0.0, 29.0, 26, 32, 29.0, 32.0, 32.0, 32.0, 0.03359904578709964, 0.011057498467043536, 0.032253771492889605], "isController": false}, {"data": ["01 Головна-778", 5, 0, 0.0, 2786.6, 607, 5527, 3220.0, 5527.0, 5527.0, 5527.0, 0.03112123588651953, 2.1187726406991074, 0.025972859559198813], "isController": false}, {"data": ["04 Послуги-858", 4, 0, 0.0, 62.75, 44, 86, 60.5, 86.0, 86.0, 86.0, 0.03408374375841443, 0.40737396470628334, 0.05635134588183166], "isController": false}, {"data": ["02 Тарифи", 5, 0, 0.0, 3655.6, 1966, 4563, 3896.0, 4563.0, 4563.0, 4563.0, 0.030563468097852004, 12.94297807185777, 0.02834284111886744], "isController": true}, {"data": ["04 Послуги-857", 5, 0, 0.0, 55.8, 38, 75, 52.0, 75.0, 75.0, 75.0, 0.03114663211466944, 0.1498566670923373, 0.055114938859161154], "isController": false}, {"data": ["03 Інтернет для дому-846", 5, 0, 0.0, 307.6, 82, 713, 209.0, 713.0, 713.0, 713.0, 0.031014868527972313, 1.9888284443562245, 0.11630575697989616], "isController": false}, {"data": ["01 Головна", 5, 0, 0.0, 2786.6, 607, 5527, 3220.0, 5527.0, 5527.0, 5527.0, 0.031114070404918516, 2.1182848057548584, 0.025966879460979843], "isController": true}, {"data": ["03 Інтернет для дому-845", 5, 0, 0.0, 147.8, 40, 308, 122.0, 308.0, 308.0, 308.0, 0.031090660365626164, 0.41699133736475563, 0.07217040985263028], "isController": false}, {"data": ["06 Інтернет-магазин-949", 4, 0, 0.0, 468.0, 332, 732, 404.0, 732.0, 732.0, 732.0, 0.033350286395584426, 2.5707729554190046, 0.02705639689758961], "isController": false}, {"data": ["06 Інтернет-магазин-947", 4, 0, 0.0, 27.5, 25, 32, 26.5, 32.0, 32.0, 32.0, 0.0332236951393734, 0.2593330031728629, 0.03038475634572577], "isController": false}, {"data": ["06 Інтернет-магазин-1 007", 4, 0, 0.0, 164.5, 153, 179, 163.0, 179.0, 179.0, 179.0, 0.033683926872194764, 0.16266310388965144, 0.034177343769736676], "isController": false}, {"data": ["04 Послуги", 5, 0, 0.0, 174.0, 117, 260, 167.0, 260.0, 260.0, 260.0, 0.03106747856343979, 0.6315253840717038, 0.13987646793836211], "isController": true}, {"data": ["06 Інтернет-магазин-1 015", 4, 0, 0.0, 1067.25, 332, 2754, 591.5, 2754.0, 2754.0, 2754.0, 0.03309176346007479, 1.2844387016446606, 0.03186374880042357], "isController": false}, {"data": ["05 Підтримка-875", 4, 0, 0.0, 69.0, 28, 123, 62.5, 123.0, 123.0, 123.0, 0.034266818582895715, 0.08474679498162442, 0.05360883141581928], "isController": false}, {"data": ["06 Інтернет-магазин", 4, 0, 0.0, 1938.0, 1218, 3838, 1348.0, 3838.0, 3838.0, 3838.0, 0.032864466938346264, 4.393696800644143, 0.18629884224645063], "isController": true}, {"data": ["05 Підтримка-876", 4, 0, 0.0, 65.0, 30, 143, 43.5, 143.0, 143.0, 143.0, 0.03389313494551679, 0.10307782764069888, 0.0557383195783694], "isController": false}, {"data": ["02 Тарифи-1 056", 5, 0, 0.0, 3655.6, 1966, 4563, 3896.0, 4563.0, 4563.0, 4563.0, 0.03083792818463284, 13.059206075611515, 0.02859735996496811], "isController": false}, {"data": ["03 Інтернет для дому", 5, 0, 0.0, 455.4, 122, 1021, 270.0, 1021.0, 1021.0, 1021.0, 0.03101890912700382, 2.405116549673681, 0.18832476371345971], "isController": true}, {"data": ["05 Підтримка", 4, 0, 0.0, 134.0, 60, 238, 119.0, 238.0, 238.0, 238.0, 0.03409158704860608, 0.18799479410812148, 0.10939937015792928], "isController": true}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 66, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
