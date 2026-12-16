#!/usr/bin/env python3
"""Register user-authorized Namiq Mustafa MP3 surahs without editing JS.

Example:
  python tools/prepare_namiq.py /path/to/mp3s \\
    --source-name 'Authorized recording collection' \\
    --source-url 'https://your-license-or-source-page.example' \\
    --permission-confirmed

Only the user can attest to the right to publish the supplied recordings.
"""
import argparse
import json
from pathlib import Path
import shutil
from urllib.parse import urlparse

ALLOWED = {1,2,3,4,5,8,9,11,12,16,17,18,19,20,22,25,27,28,33,34,36,37,38,40,47,48,49,53,55,56,67,72,74,76,77,78,79,80,81,83,84,85,86,89,91,93}
DEST = Path(__file__).resolve().parent.parent

def main():
    parser=argparse.ArgumentParser(description='Register authorized MP3 files for Namiq Mustafa (46-surah catalog).')
    parser.add_argument('input_folder',type=Path)
    parser.add_argument('--source-name',required=True,help='Identity and attribution of the authorized audio source')
    parser.add_argument('--source-url',required=True,help='HTTPS URL documenting source/permission')
    parser.add_argument('--permission-confirmed',action='store_true',help='Confirm you own publishing/streaming permission')
    args=parser.parse_args()
    if not args.permission_confirmed:
        parser.error('Use --permission-confirmed only after verifying that you have permission to distribute/stream the recordings.')
    if urlparse(args.source_url).scheme!='https' or not urlparse(args.source_url).netloc:
        parser.error('--source-url must be a valid HTTPS URL')
    folder=args.input_folder.resolve()
    if not folder.is_dir():parser.error('Input is not a folder')
    selected=[]
    for file in sorted(folder.glob('*.mp3')):
        if not file.stem.isdecimal():
            print('Skip unrelated filename:',file.name);continue
        n=int(file.stem)
        if n not in ALLOWED:
            print('Skip unindexed surah:',file.name);continue
        if file.stat().st_size<4096:
            print('Skip implausibly small file:',file.name);continue
        with file.open('rb') as f:magic=f.read(4)
        if not (magic.startswith(b'ID3') or (len(magic)>=2 and magic[0]==0xFF and (magic[1]&0xE0)==0xE0)):
            print('Skip non-MP3 data:',file.name);continue
        selected.append((n,file))
    if not selected:parser.error('No valid, numbered, indexed MP3 files were found')
    target=DEST/'audio'/'namiq'
    target.mkdir(parents=True,exist_ok=True)
    for n,src in selected:
        destination=target/f'{n:03d}.mp3'
        if src!=destination:shutil.copyfile(src,destination)
    manifest={'version':1,'reciter':'iq.namiq','sourceName':args.source_name,'sourceUrl':args.source_url,'tracks':[n for n,_ in selected]}
    (DEST/'namiq-audio.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print('Registered',len(selected),'surahs. Review license/credits and upload the updated manifest plus /audio/namiq to GitHub Pages.')

if __name__=='__main__':main()
