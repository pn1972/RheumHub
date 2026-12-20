@echo off
title RheumHub - Clinical Workstation
echo Starting RheumHub at http://localhost:8765 ...
start "" "http://localhost:8765"
python server.py
pause
