# 株価チャートシミュレーター

仮想市場における株価の値動きを、参加者グループのパラメータでシミュレートするSPAです。

## 技術スタック

- React + TypeScript + Vite
- Tailwind CSS
- recharts（ローソク足は CustomShape）
- useReducer + Context

## 起動方法

```bash
npm install
npm run dev
```

ブラウザで http://localhost:5173 を開いてください。

## 使い方

1. 参加者グループのパラメータを調整（プリセットも利用可）
2. 初期株価・シード・ティック間隔を設定
3. **Start** でリアルタイム自動、または手動ステップモードで進行
4. ローソク足・出来高・板・歩み値をリアルタイムで確認

仕様の詳細は `references/stock_simulator_spec.md` を参照してください。
