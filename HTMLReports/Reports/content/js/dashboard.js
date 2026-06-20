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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.75, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.5, 500, 1500, "HTTP Request - Calculator-1"], "isController": false}, {"data": [0.5, 500, 1500, "HTTP Request - Courencis"], "isController": false}, {"data": [0.6875, 500, 1500, "HTTP Request - Calculator-0"], "isController": false}, {"data": [0.9375, 500, 1500, "HTTP Request - Home-1"], "isController": false}, {"data": [1.0, 500, 1500, "HTTP Request - Home-0"], "isController": false}, {"data": [0.5, 500, 1500, "HTTP Request - Converions"], "isController": false}, {"data": [1.0, 500, 1500, "HTTP Request - Courencis-0"], "isController": false}, {"data": [0.9875, 500, 1500, "HTTP Request - Courencis-1"], "isController": false}, {"data": [1.0, 500, 1500, "HTTP Request - Help-0"], "isController": false}, {"data": [0.9, 500, 1500, "HTTP Request - Help-1"], "isController": false}, {"data": [0.5, 500, 1500, "HTTP Request - Home"], "isController": false}, {"data": [0.9875, 500, 1500, "HTTP Request - Converions-1"], "isController": false}, {"data": [1.0, 500, 1500, "HTTP Request - Converions-0"], "isController": false}, {"data": [0.5, 500, 1500, "HTTP Request - Help"], "isController": false}, {"data": [0.25, 500, 1500, "HTTP Request - Calculator"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 600, 0, 0.0, 558.0650000000003, 250, 3491, 309.0, 906.3999999999992, 1822.6499999999996, 3266.99, 63.62672322375397, 969.8518690349947, 12.344247083775185], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["HTTP Request - Calculator-1", 40, 0, 0.0, 1051.9500000000003, 254, 1987, 1021.5, 1870.3, 1979.8999999999999, 1987.0, 7.883326763894364, 177.26707232952307, 1.162482755222704], "isController": false}, {"data": ["HTTP Request - Courencis", 40, 0, 0.0, 578.5250000000002, 530, 942, 562.0, 616.9, 771.3999999999994, 942.0, 9.22083909635777, 210.82764234670356, 2.6834082526509913], "isController": false}, {"data": ["HTTP Request - Calculator-0", 40, 0, 0.0, 747.9249999999998, 251, 1551, 575.0, 1514.3, 1548.3999999999999, 1551.0, 6.372470925601402, 2.4083459455153737, 0.914798072327545], "isController": false}, {"data": ["HTTP Request - Home-1", 40, 0, 0.0, 317.925, 251, 610, 286.5, 547.4, 560.5, 610.0, 9.70638194612958, 218.26088934724578, 1.4313121815093421], "isController": false}, {"data": ["HTTP Request - Home-0", 40, 0, 0.0, 287.0499999999999, 251, 328, 277.5, 316.0, 316.95, 328.0, 9.748964172556665, 3.684422983183037, 1.3995095052400683], "isController": false}, {"data": ["HTTP Request - Converions", 40, 0, 0.0, 572.4000000000001, 526, 854, 566.0, 604.9, 766.4999999999993, 854.0, 10.172939979654121, 232.59672240590032, 2.960484486266531], "isController": false}, {"data": ["HTTP Request - Courencis-0", 40, 0, 0.0, 284.07500000000005, 251, 314, 279.5, 303.0, 308.75, 314.0, 10.787486515641856, 4.07691140776699, 1.5485942556634305], "isController": false}, {"data": ["HTTP Request - Courencis-1", 40, 0, 0.0, 294.27500000000003, 250, 643, 277.0, 314.8, 490.3499999999992, 643.0, 9.844942160964804, 221.37659980310116, 1.451744400689146], "isController": false}, {"data": ["HTTP Request - Help-0", 40, 0, 0.0, 292.77500000000003, 250, 352, 290.0, 319.5, 338.19999999999993, 352.0, 9.64785335262904, 3.6462102026049203, 1.384994573082489], "isController": false}, {"data": ["HTTP Request - Help-1", 40, 0, 0.0, 336.67500000000007, 251, 639, 282.5, 571.8, 581.55, 639.0, 9.269988412514484, 208.44800115874853, 1.3669611819235226], "isController": false}, {"data": ["HTTP Request - Home", 40, 0, 0.0, 605.1500000000002, 525, 910, 575.0, 826.0, 865.4499999999998, 910.0, 9.101251422070535, 208.093358930603, 2.6486063708759957], "isController": false}, {"data": ["HTTP Request - Converions-1", 40, 0, 0.0, 290.90000000000003, 251, 550, 279.0, 306.8, 490.34999999999917, 550.0, 10.931948619841487, 245.81938371139657, 1.6120353921836568], "isController": false}, {"data": ["HTTP Request - Converions-0", 40, 0, 0.0, 281.3, 251, 310, 277.0, 303.9, 305.0, 310.0, 11.025358324145534, 4.166810226019845, 1.582741868798236], "isController": false}, {"data": ["HTTP Request - Help", 40, 0, 0.0, 629.725, 526, 927, 584.5, 866.6999999999999, 873.95, 927.0, 8.71459694989107, 199.25279139433553, 2.536083877995643], "isController": false}, {"data": ["HTTP Request - Calculator", 40, 0, 0.0, 1800.325, 532, 3491, 1625.5, 3268.9, 3369.9999999999995, 3491.0, 6.07810363166692, 138.971328445525, 1.7688231271843184], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 600, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
