#!/usr/bin/env python3
"""Локальный сервер с заголовками COOP/COEP для EmulatorJS (PPSSPP).
Запуск: python server.py [порт]   (по умолчанию 8080)
"""
import sys, os, json, threading, webbrowser
from urllib.parse import quote
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)
GAME_EXT = {'.iso', '.cso', '.pbp', '.chd'}
COVER_EXT = ('.jpg', '.jpeg', '.png', '.webp')

def list_games():
    folder = os.path.join(ROOT, 'roms')
    os.makedirs(folder, exist_ok=True)
    names = os.listdir(folder)
    games = []
    for f in sorted(names, key=str.lower):
        stem, ext = os.path.splitext(f)
        if ext.lower() not in GAME_EXT:
            continue
        cover = ''
        for ce in COVER_EXT:
            if stem + ce in names:
                cover = 'roms/' + quote(stem + ce)
                break
        games.append({'title': stem.replace('_', ' '), 'description': '',
                      'cover': cover, 'romUrl': 'roms/' + quote(f)})
    return games

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split('?')[0] == '/games.json':
            body = json.dumps(list_games(), ensure_ascii=False).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            super().do_GET()

    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      '.iso': 'application/octet-stream',
                      '.cso': 'application/octet-stream',
                      '.wasm': 'application/wasm'}

    def end_headers(self):
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        self.send_header('Cross-Origin-Resource-Policy', 'cross-origin')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    url = f'http://localhost:{port}'
    print(f'Сайт запущен: {url}  (закрой это окно, чтобы остановить)')
    threading.Timer(1, webbrowser.open, [url]).start()
    ThreadingHTTPServer(('0.0.0.0', port), Handler).serve_forever()
