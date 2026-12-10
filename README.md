# X Media Folder (X-MF)

X（Twitter）のタイムラインに表示される画像・動画・GIF・外部リンクカードを自動的に折り畳み、ワンクリックの展開ボタンに置き換えるChrome拡張機能です。
X Premium（有料ユーザー）による**5枚以上の複数画像投稿**や、動画混在ポスト、OGPサムネイル付きの外部リンクカードにも対応しており、タイムラインの視認性とスクロール快適性を向上させます。

<img width="1200" height="675" alt="562cdc1f-79ef-471b-bd9b-cb12969dfa9b" src="https://github.com/user-attachments/assets/03896524-bba6-4aa0-b74b-1aaa374aad44" />

## 主な機能

* **枚数制限なしのメディア折り畳み**
  * 1〜4枚の通常投稿はもちろん、5枚以上の複数枚投稿もレイアウト崩れなく外枠ごと綺麗に折り畳みます。
  * ボタンにはメディアの種別と件数（例：`▶ 画像6枚を表示`、`▶ 画像2枚・動画1件を表示`）が自動表示されます。

<img width="702" height="547" alt="スクリーンショット 2026-12-10 150540" src="https://github.com/user-attachments/assets/d6fc34c4-b8ca-434d-988c-a72087585e40" />
<img width="696" height="866" alt="スクリーンショット 2026-12-10 150551" src="https://github.com/user-attachments/assets/514f5c1a-5157-4251-88fc-354ae9917401" />

* **外部リンクカード（OGPサムネイル）の折り畳み**
  * 記事URLなどのサムネイル付きリンクカードも `▶ リンクカードを表示` ボタンに圧縮できます。
* **引用リポストの分離判定**
  * 元ポストのメディアと引用元ポストのメディアを個別に判定し、それぞれ独立して開閉できます。
* **リアルタイム設定変更（ポップアップUI）**
  * ブラウザ右上の拡張機能アイコンから、ページをリロードせずに以下の設定を即座に切り替えられます。
    * 折り畳み機能の全体のON / OFF
    * 折り畳みを開始するメディア枚数の指定（1枚〜50枚）
    * 動画・GIFの対象ON / OFF
    * 外部リンクカードの対象ON / OFF
    * 引用リポスト内のメディア・カードの対象ON / OFF

## インストール方法（デベロッパーモード）

1. 本リポジトリのファイルをダウンロード（`Code` > `Download ZIP`）し、任意のフォルダに解凍します。
2. Chrome（またはEdgeなどのChromium系ブラウザ）のアドレスバーに `chrome://extensions/` と入力して開きます。
3. 画面右上の **「デベロッパーモード」** をオンにします。
4. 左上の **「パッケージ化されていない拡張機能を読み込む」** をクリックし、解凍したフォルダ（`manifest.json` が入っているフォルダ）を選択します。
5. X（`https://x.com`）を開き、タイムライン上の画像やリンクカードがボタン化されていれば導入完了です。

## ファイル構成

```text
x-media-folder/
├── manifest.json   # 拡張機能の設定ファイル（Manifest V3）
├── content.js      # タイムライン監視・折り畳みUI生成スクリプト
├── styles.css      # 折り畳み・トグルボタン用スタイルシート
├── popup.html      # 設定ポップアップ画面のHTML
└── popup.js        # 設定の保存・同期処理（chrome.storage.sync）
```

## 動作環境

* Google Chrome / Microsoft Edge（Manifest V3 対応ブラウザ）
* 対象サイト：https://x.com/*、https://twitter.com/*

## ライセンス・クレジット
* License: MIT License
* Built with Gemini
