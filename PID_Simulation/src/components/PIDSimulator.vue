<template>
<div class="simulator-container">
    <h1>PID制御シミュレータ</h1>

    <div class="system-selector">
    <h3>制御対象の選択</h3>
    <label>
        <input type="radio" v-model="params.systemType" value="firstOrder" />
        一次遅れ系
    </label>
    <label>
        <input type="radio" v-model="params.systemType" value="secondOrder" />
        二次遅れ系
    </label>
    </div>

    <div class="main-content">
    <div id="chart"></div>
    
    <div class="controls">
    <div class="control-group">
        <h3>PIDパラメータ</h3>
        <label>Kp: {{ params.Kp.toFixed(2) }}</label>
        <input type="range" v-model.number="params.Kp" min="0" max="5" step="0.1" />

        <label>Ki: {{ params.Ki.toFixed(2) }}</label>
        <input type="range" v-model.number="params.Ki" min="0" max="5" step="0.1" />

        <label>Kd: {{ params.Kd.toFixed(2) }}</label>
        <input type="range" v-model.number="params.Kd" min="0" max="5" step="0.1" />

        <hr style="margin: 15px 0;">

        <h3 v-if="params.systemType === 'firstOrder'">一次遅れ系の特性</h3>
        <h3 v-if="params.systemType === 'secondOrder'">二次遅れ系の特性</h3>

        <template v-if="params.systemType === 'firstOrder'">
            <label>K (ゲイン): {{ params.K.toFixed(2) }}</label>
            <input type="range" v-model.number="params.K" min="0.1" max="5" step="0.1" />
            
            <label>T (時定数): {{ params.T.toFixed(2) }}</label>
            <input type="range" v-model.number="params.T" min="0.1" max="5" step="0.1" />
        </template>

        <template v-if="params.systemType === 'secondOrder'">
            <label>ζ (減衰比): {{ params.zeta.toFixed(2) }}</label>
            <input type="range" v-model.number="params.zeta" min="-1.0" max="1.0" step="0.1" />
            
            <label>ωn (固有角周波数): {{ params.wn.toFixed(2) }}</label>
            <input type="range" v-model.number="params.wn" min="0.1" max="10" step="0.1" />
        </template>
    </div>
    </div>
    </div>
</div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import Plotly from 'plotly.js-dist-min';
import { runSimulation } from '../simulation.js';

// ✨全てのパラメータを含むリアクティブなオブジェクト
const params = ref({
systemType: 'firstOrder', // 初期表示は一次遅れ系
Kp: 1.0, Ki: 1.0, Kd: 0.0,  // PID
zeta: 0.1, wn: 2.0,         // 二次遅れ系
K: 1.0, T: 1.0              // 一次遅れ系
});

const updateGraph = () => {
const { timePoints, valuePoints } = runSimulation(params.value);

Plotly.react(
    'chart',
    [
    { x: timePoints, y: valuePoints, mode: 'lines', name: 'Response' },
    { x: timePoints, y: Array(timePoints.length).fill(1), mode: 'lines', name: 'Target', line: { dash: 'dash', color: 'red' } }
    ],
    {
    title: `${params.value.systemType === 'firstOrder' ? '一次' : '二次'}遅れ系のステップ応答`,
    xaxis: { title: 'Time [s]' },
    yaxis: { title: 'Output', range: [-0.5, 2.5] }
    }
);
};

watch(params, updateGraph, { deep: true });
onMounted(updateGraph);
</script>

<style scoped>
.simulator-container {
    font-family: sans-serif;
    text-align: center;
    max-width: 1400px;
    margin: 0 auto;
}
.system-selector {
	margin-bottom: 20px;
}
.system-selector label {
margin: 0 15px;
}
.main-content {
display: flex;
gap: 20px;
align-items: flex-start;
margin-bottom: 20px;
}
#chart {
flex: 2;
min-width: 700px;
height: 500px;
}
.controls {
display: flex;
flex-direction: column;
gap: 20px;
min-width: 250px;
flex-shrink: 0;
}
.control-group {
border: 1px solid #ccc;
border-radius: 8px;
padding: 10px 20px;
text-align: left;
}
label {
display: block;
margin-top: 10px;
}
input[type="range"] {
width: 100%;
}
</style>