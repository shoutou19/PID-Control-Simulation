// src/simulation.js

// PIDコントローラーのクラス (変更なし)
class PID {
    constructor(Kp, Ki, Kd, target) {
        this.Kp = Kp; this.Ki = Ki; this.Kd = Kd;
        this.target = target;
        this.integral = 0;
        this.prev_error = 0;
    }

    update(current_value, dt) {
        const error = this.target - current_value;
        this.integral += error * dt;
        const derivative = (error - this.prev_error) / dt;
        this.prev_error = error;
        return this.Kp * error + this.Ki * this.integral + this.Kd * derivative;
    }
}

// ✨一次遅れ系のクラス (新規追加)
class FirstOrderSystem {
    constructor(K, T) {
        this.K = K;
        this.T = T > 0.01 ? T : 0.01; // ゼロ除算を避ける
        this.y = 0; // 出力
    }

    update(input, dt) {
        // T*y' + y = K*input の微分方程式を解く
        const dy = (this.K * input - this.y) / this.T;
        this.y += dy * dt;
        return this.y;
    }
}

// 二次遅れ系のクラス (変更なし)
class SecondOrderSystem {
    constructor(zeta, wn) {
        this.zeta = zeta; this.wn = wn;
        this.y = 0;
        this.dy = 0;
    }

    update(input, dt) {
        const ddy = this.wn * this.wn * (input - this.y) - 2 * this.zeta * this.wn * this.dy;
        this.dy += ddy * dt;
        this.y += this.dy * dt;
        return this.y;
    }
}

// ✨シミュレーション実行関数 (更新)
export function runSimulation(params) {
    const { Kp, Ki, Kd, systemType, K, T, zeta, wn } = params;

    const pid = new PID(Kp, Ki, Kd, 1.0);
    let system;

    // パラメータに応じて使用するシステムを切り替え
    if (systemType === 'firstOrder') {
        system = new FirstOrderSystem(K, T);
    } else {
        system = new SecondOrderSystem(zeta, wn);
    }

    const simTime = 10.0;
    const dt = 0.01;
    const steps = simTime / dt;

    const timePoints = [];
    const valuePoints = [];

    let currentValue = 0;
    for (let i = 0; i < steps; i++) {
        const t = i * dt;
        const controlSignal = pid.update(currentValue, dt);
        currentValue = system.update(controlSignal, dt);

        timePoints.push(t);
        valuePoints.push(currentValue);
    }
    return { timePoints, valuePoints };
}