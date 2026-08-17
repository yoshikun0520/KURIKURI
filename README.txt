よしくんGPT PWA

1. このフォルダ内で:
   python -m pip install -r requirements.txt

2. .env.example を .env にコピーし、APIキーを入れる:
   OPENAI_API_KEY=sk-...
   OPENAI_MODEL=gpt-5

3. 起動:
   python app.py

4. PCブラウザ:
   http://127.0.0.1:8000

注意:
- スマホへ「PWAとして」インストールする本番構成は HTTPS 推奨です。
- APIキーは絶対にHTML/JavaScriptへ書かないでください。
- 同一Wi-Fiでの閲覧だけならPCのLAN IP:8000でアクセスできますが、
  Service Worker/PWAインストールはHTTPS要件の影響を受けます。
