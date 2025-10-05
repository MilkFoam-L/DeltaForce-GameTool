// 音源切换逻辑
document.addEventListener('DOMContentLoaded', function() {
    const sourceButtons = document.querySelectorAll('.source-btn');
    const playerContainers = document.querySelectorAll('.player-container');

    // 存储所有播放器实例的引用
    let players = {
        netease: null,
        hajimi: null
    };

    // 初始化播放器实例引用（MetingJS会自动创建APlayer实例）
    setTimeout(() => {
        // MetingJS创建的APlayer实例会存储在aplayer变量中
        const neteaseAplayer = document.querySelector('#netease-player .aplayer');
        const hajimiAplayer = document.querySelector('#hajimi-player .aplayer');

        if (neteaseAplayer && neteaseAplayer.aplayer) {
            players.netease = neteaseAplayer.aplayer;
        }
        if (hajimiAplayer && hajimiAplayer.aplayer) {
            players.hajimi = hajimiAplayer.aplayer;
        }
    }, 1000);

    // 音源切换函数
    function switchSource(source) {
        // 停止所有播放器
        if (players.netease) {
            players.netease.pause();
        }
        if (players.hajimi) {
            players.hajimi.pause();
        }

        // 切换按钮激活状态
        sourceButtons.forEach(btn => {
            if (btn.dataset.source === source) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // 切换播放器显示
        playerContainers.forEach(container => {
            if (container.id === `${source}-player`) {
                container.classList.add('active');
            } else {
                container.classList.remove('active');
            }
        });
    }

    // 绑定按钮点击事件
    sourceButtons.forEach(button => {
        button.addEventListener('click', function() {
            const source = this.dataset.source;
            switchSource(source);
        });
    });

    // 键盘快捷键支持（可选）
    document.addEventListener('keydown', function(e) {
        // 按 1 切换到网易云音源
        if (e.key === '1') {
            switchSource('netease');
        }
        // 按 2 切换到哈基米音源
        if (e.key === '2') {
            switchSource('hajimi');
        }
    });

    // 添加播放器加载完成的视觉反馈
    const metingElements = document.querySelectorAll('meting-js');
    metingElements.forEach((meting, index) => {
        // 监听播放器加载完成
        const observer = new MutationObserver(() => {
            const aplayer = meting.parentElement.querySelector('.aplayer');
            if (aplayer) {
                console.log(`播放器 ${index + 1} 加载完成`);
                observer.disconnect();
            }
        });

        observer.observe(meting.parentElement, {
            childList: true,
            subtree: true
        });
    });

    // 控制台输出提示信息
    console.log('%c🎵 哈基米音乐播放器已就绪', 'color: #667eea; font-size: 16px; font-weight: bold;');
    console.log('%c快捷键: 按 1 切换网易云音源，按 2 切换哈基米音源', 'color: #999; font-size: 12px;');
});

// 自适应播放器高度（可选增强功能）
window.addEventListener('resize', function() {
    const playerWrapper = document.querySelector('.player-wrapper');
    const activePlayer = document.querySelector('.player-container.active .aplayer');

    if (activePlayer && playerWrapper) {
        const playerHeight = activePlayer.offsetHeight;
        playerWrapper.style.minHeight = `${playerHeight}px`;
    }
});
