@echo off
cd /d "%~dp0"
python -c "import yt_dlp" 2>nul
if errorlevel 1 (
 echo Dependensi belum terpasang. Jalankan python -m pip install -r requirements.txt
 pause
 exit /b 1
)
python -B local_player.py
pause
