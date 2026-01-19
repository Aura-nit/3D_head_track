# Head-Coupled Perspective WebGL App

Webカメラと顔認識技術を用いて、一般的なPCモニターを「奥行きのある窓」や「空間再現ディスプレイ」のように変化させるWebアプリケーションです。

ユーザーの顔の位置をリアルタイムに追跡し、**Off-Axis Projection (非対称視推台)** と物理ベースの視差計算を行うことで、画面の中の3Dオブジェクトが現実空間に存在するかのような錯覚（騙し絵効果）を生み出します。

## ✨ 特徴

*   **Head-Coupled Perspective (視点追従)**: 顔を左右上下に動かすと、それに応じて3Dシーンの見える角度が変化します。
*   **物理ベース・キャリブレーション**: 
    *   瞳孔間距離（IPD）から画面までの物理的な距離を推定。
    *   モニター幅（50cm想定）とWebカメラの画角から、現実の頭の移動量（cm）を仮想カメラに1:1で反映させます。
*   **没入感のある表現**:
    *   PBR質感の3Dモデル（Damaged Helmet）。
    *   サイバーパンク風のライティングとパーティクルエフェクト。
    *   画面手前に飛び出す「Pop-Out」演出。

## 🚀 実行方法

### 必須要件
*   Node.js (v18以上推奨)
*   Webカメラ付きのPC

### インストールと起動

1.  依存関係のインストール:
    ```bash
    npm install
    ```

2.  開発サーバーの起動:
    ```bash
    npm run dev
    ```

3.  ブラウザでアクセス:
    ターミナルに表示されるURL（通常 `http://localhost:5173`）を開き、カメラの使用を許可してください。

## 🛠 デプロイ

GitHub Pagesへのデプロイに対応しています。

```bash
npm run deploy
```
上記コマンドで `dist` ディレクトリの内容を `gh-pages` ブランチにプッシュします。

## ⚙️ 設定の調整

`src/Experience/CameraSystem.js` 内のパラメータで挙動を微調整できます。

```javascript
this.calibration = {
    monitorWidthCm: 50,  // モニターの横幅 (cm)
    avgIrisDistCm: 6.3,  // 平均的な瞳孔間距離 (cm)
    webcamFovDeg: 60     // Webカメラの視野角 (度)
};
```

## 📦 技術スタック

*   **Vite**: 高速なビルドツール / 開発サーバー
*   **Three.js**: WebGLレンダリング
*   **Google MediaPipe Face Mesh**: 高精度な顔・虹彩認識

## License

MIT
