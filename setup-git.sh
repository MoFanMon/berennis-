#!/bin/bash

# Berennis Cafe - GitHub 初始化设置脚本

echo "=========================================="
echo "  🍃 Berennis Cafe - GitHub 初始化设置"
echo "=========================================="
echo ""

cd "$(dirname "$0")"

# 初始化 Git（如果需要）
if [ ! -d ".git" ]; then
    echo "📦 初始化 Git 仓库..."
    git init
    echo ""
fi

# 检查是否已有远程仓库
echo "🔍 检查远程仓库配置..."
REMOTE_URL=$(git remote get-url origin 2>/dev/null || echo "")

if [ -n "$REMOTE_URL" ]; then
    echo "✅ 已配置的远程仓库: $REMOTE_URL"
    echo ""
    read -p "是否要更换远程仓库？(y/N): " change_remote
    
    if [ "$change_remote" = "y" ] || [ "$change_remote" = "Y" ]; then
        echo ""
        echo "请输入你的 GitHub 仓库 URL，例如:"
        echo "  https://github.com/你的用户名/berinnes.git"
        echo "  或"
        echo "  git@github.com:你的用户名/berinnes.git"
        echo ""
        read -p "GitHub 仓库 URL: " new_remote
        
        if [ -n "$new_remote" ]; then
            git remote set-url origin "$new_remote"
            echo "✅ 远程仓库已更新"
        fi
    fi
else
    echo ""
    echo "⚠️  未配置远程仓库"
    echo ""
    echo "请选择以下方式之一:"
    echo ""
    echo "1️⃣  如果你还没有 GitHub 仓库:"
    echo "   - 访问 https://github.com/new"
    echo "   - 创建新仓库，名称为 berinnes"
    echo "   - 复制仓库 URL"
    echo "   - 运行: git remote add origin <你的仓库URL>"
    echo ""
    echo "2️⃣  如果你已有仓库 URL，直接输入:"
    read -p "GitHub 仓库 URL: " remote_url
    
    if [ -n "$remote_url" ]; then
        git remote add origin "$remote_url"
        echo "✅ 远程仓库已添加"
    fi
fi

echo ""
echo "=========================================="
echo "  🎉 初始化完成！"
echo "=========================================="
echo ""
echo "📋 可用命令:"
echo ""
echo "  1️⃣  首次推送代码:"
echo "      ./git-auto-push.sh"
echo ""
echo "  2️⃣  手动提交:"
echo "      ./git-auto-push.sh \"你的提交信息\""
echo ""
echo "  3️⃣  直接使用 Git 命令:"
echo "      git add ."
echo "      git commit -m \"提交信息\""
echo "      git push"
echo ""
