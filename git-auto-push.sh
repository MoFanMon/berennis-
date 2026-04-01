#!/bin/bash

# Berennis Cafe - 自动 Git 提交脚本
# 使用方法: ./git-auto-push.sh [提交信息]

# 配置
BRANCH="main"
REMOTE="origin"

# 获取提交信息，默认使用时间戳
if [ -z "$1" ]; then
    COMMIT_MSG="Auto save: $(date '+%Y-%m-%d %H:%M:%S')"
else
    COMMIT_MSG="$1"
fi

# 切换到脚本所在目录
cd "$(dirname "$0")"

# 检查是否有更改
if git diff --quiet && git diff --cached --quiet && git status --porcelain | grep -q "^??"; then
    # 只有未跟踪文件
    if git status --porcelain | grep -q "^?? backend/\|^?? frontend/\|^?? *.md\|^?? .gitignore"; then
        echo "📁 发现新文件，开始提交..."
    else
        echo "✅ 没有需要提交的更改"
        exit 0
    fi
fi

# 检查远程仓库是否已配置
if ! git remote get-url $REMOTE > /dev/null 2>&1; then
    echo "⚠️  未配置远程仓库，请先运行:"
    echo "   git remote add origin <你的GitHub仓库URL>"
    echo ""
    echo "📝 正在暂存所有更改..."
    git add -A
    echo "💾 正在提交..."
    git commit -m "$COMMIT_MSG"
    echo "✅ 提交成功！"
    echo ""
    echo "⚠️  请手动推送: git push -u $REMOTE $BRANCH"
    exit 0
fi

echo "📝 正在暂存所有更改..."
git add -A

echo "💾 正在提交..."
git commit -m "$COMMIT_MSG"

echo "🚀 正在推送到 GitHub..."
git push -u $REMOTE $BRANCH

if [ $? -eq 0 ]; then
    echo "✅ 成功同步到 GitHub!"
else
    echo "❌ 推送失败，请检查网络或权限"
    exit 1
fi
