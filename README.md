# Chatovoice

`index.html` をブラウザーで直接開いて使えるテキスト読み上げツールです。ビルドやWebサーバーは不要です。

1. 文章を入力し、**Enter** または **読み上げ** を押します。改行は **Shift + Enter** です。
2. 再生が終わると入力欄が空になり、文章が履歴に残ります。再生中に入力した文章や、読み上げに失敗した文章は入力欄に残ります。
3. 履歴の **再生** ですぐに読み直せます。**入力欄へ** を押すと、文章を編集してから読み上げられます。

履歴は、同じ場所の `index.html` を同じブラウザーで開いたときに最大100件まで復元されます。ブラウザーでローカルファイルの保存領域が使える必要があります。

## ずんだもんを使う

Windowsでは、`start-voicevox.cmd` でエンジンを起動し、`index.html` を開きます。画面右上に **ずんだもん · VOICEVOX** と表示されたら使えます。エンジンが停止している場合は、端末にインストールされた日本語音声に切り替わります。

別のWindows端末では、[VOICEVOX公式サイト](https://voicevox.hiroshiba.jp/) のエンジン同梱版を既定の場所にインストールするか、[VOICEVOX ENGINEの公式リリース](https://github.com/VOICEVOX/voicevox_engine/releases) のWindows CPU版を展開し、`voicevox-engine/windows-cpu/run.exe` となるように配置してください。すでにVOICEVOXエディターが起動している場合は、終了してから `start-voicevox.cmd` を実行します。

macOSやLinuxでVOICEVOX ENGINEを使う場合は、公式リリースのエンジンを次の引数で起動します。

```sh
./run --host 127.0.0.1 --port 50021 --cors_policy_mode localapps --allow_origin null --disable_mutable_api
```

音声提供 **VOICEVOX:ずんだもん**。音声の利用条件は [VOICEVOX ずんだもん公式ページ](https://voicevox.hiroshiba.jp/product/zundamon/) で確認できます。
