#!/bin/bash

echo "🦷 Dental Cluster 배포 프로세스 시작..."

# 1. Git 상태 확인
echo "📋 Git 상태 확인..."
git status

# 2. 변경사항 추가
echo "📦 변경사항 스테이징..."
git add -A

# 3. 커밋
if [ -z "$1" ]; then
  echo "💬 커밋 메시지를 입력하세요:"
  read commit_message
else
  commit_message="$1"
fi

git commit -m "$commit_message"

# 4. GitHub에 푸시 (이것이 Actions를 트리거)
echo "🚀 GitHub에 푸시 중..."
git push origin main

# 5. GitHub Actions 페이지 열기
echo "👀 GitHub Actions에서 진행상황 확인..."
open https://github.com/dentcluster-lang/dental-cluster/actions

# 6. 잠시 대기 후 사이트 열기
echo "⏳ 배포 완료를 기다리는 중... (약 2-3분)"
echo "🌐 곧 사이트가 열립니다: https://dental-cluster-50c71.web.app"

