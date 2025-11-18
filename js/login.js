/**
 * 登录页面脚本
 * 处理用户登录逻辑、表单验证、错误处理等
 * @author 订单管理系统
 * @version 1.0.0
 */

/**
 * 登录页面类
 * 管理登录页面的所有功能和交互
 */
class LoginPage {
    constructor() {
        /**
         * 登录表单元素
         * @type {HTMLFormElement}
         */
        this.loginForm = document.getElementById('loginForm');
        
        /**
         * 用户名输入框
         * @type {HTMLInputElement}
         */
        this.usernameInput = document.getElementById('username');
        
        /**
         * 密码输入框
         * @type {HTMLInputElement}
         */
        this.passwordInput = document.getElementById('password');
        
        /**
         * 错误消息显示元素
         * @type {HTMLElement}
         */
        this.errorMessage = document.getElementById('errorMessage');
        
        /**
         * 登录按钮
         * @type {HTMLButtonElement}
         */
        this.loginButton = null;
        
        this.init();
    }

    /**
     * 初始化登录页面
     * 绑定事件监听器，设置默认焦点
     */
    init() {
        // 获取登录按钮
        this.loginButton = this.loginForm.querySelector('button[type="submit"]');
        
        // 绑定表单提交事件
        this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        
        // 绑定输入框回车事件
        this.usernameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.passwordInput.focus();
            }
        });
        
        this.passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.loginForm.dispatchEvent(new Event('submit'));
            }
        });
        
        // 绑定输入框变化事件，清除错误状态
        [this.usernameInput, this.passwordInput].forEach(input => {
            input.addEventListener('input', () => this.clearError());
        });
        
        // 设置用户名输入框为默认焦点
        this.usernameInput.focus();
        
        // 检查是否已登录
        this.checkAlreadyLoggedIn();
    }

    /**
     * 处理登录表单提交
     * @param {Event} event - 表单提交事件
     */
    async handleLogin(event) {
        event.preventDefault();
        
        // 清除之前的错误信息
        this.clearError();
        
        // 验证表单
        const validation = this.validateForm();
        if (!validation.valid) {
            this.showError(validation.errors[0]);
            return;
        }
        
        // 显示加载状态
        this.setLoading(true);
        
        try {
            // 获取用户输入
            const username = this.usernameInput.value.trim();
            const password = this.passwordInput.value;
            
            // 调用登录API
            const result = await this.performLogin(username, password);
            
            if (result.success) {
                // 登录成功，保存用户信息
                Utils.storage.set('currentUser', result.user);
                
                // 显示成功消息
                Utils.showNotification('登录成功！正在跳转...', 'success');
                
                // 跳转到主页面
                setTimeout(() => {
                    window.location.href = 'main.html';
                }, 1000);
            } else {
                // 登录失败
                this.showError(result.message || '登录失败，请重试');
            }
        } catch (error) {
            console.error('登录错误:', error);
            this.showError('登录失败：' + (error.message || '网络错误'));
        } finally {
            // 隐藏加载状态
            this.setLoading(false);
        }
    }

    /**
     * 验证登录表单
     * @returns {Object} 验证结果 {valid: boolean, errors: Array}
     */
    validateForm() {
        const errors = [];
        
        const username = this.usernameInput.value.trim();
        const password = this.passwordInput.value;
        
        if (!username) {
            errors.push('请输入用户名');
            this.usernameInput.classList.add('error');
        } else {
            this.usernameInput.classList.remove('error');
            this.usernameInput.classList.add('success');
        }
        
        if (!password) {
            errors.push('请输入密码');
            this.passwordInput.classList.add('error');
        } else {
            this.passwordInput.classList.remove('error');
            this.passwordInput.classList.add('success');
        }
        
        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * 执行登录操作
     * @param {string} username - 用户名
     * @param {string} password - 密码
     * @returns {Promise<Object>} 登录结果
     */
    async performLogin(username, password) {
        // 模拟API调用延迟
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // 这里应该调用实际的登录API
        // 由于我们使用Electron IPC通信，需要通过主进程进行验证
        if (window.electronAPI) {
            return await window.electronAPI.invoke('user:login', { username, password });
        } else {
            // 开发环境下的模拟登录
            if (username === 'admin' && password === 'admin123') {
                return {
                    success: true,
                    user: {
                        id: 1,
                        username: 'admin',
                        role: 'admin'
                    }
                };
            } else {
                return {
                    success: false,
                    message: '用户名或密码错误'
                };
            }
        }
    }

    /**
     * 显示错误信息
     * @param {string} message - 错误消息
     */
    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.classList.add('show');
        
        // 添加输入框错误样式
        this.usernameInput.classList.add('error');
        this.passwordInput.classList.add('error');
    }

    /**
     * 清除错误信息
     */
    clearError() {
        this.errorMessage.textContent = '';
        this.errorMessage.classList.remove('show');
        
        // 移除输入框错误样式
        this.usernameInput.classList.remove('error');
        this.passwordInput.classList.remove('error');
    }

    /**
     * 设置加载状态
     * @param {boolean} loading - 是否显示加载状态
     */
    setLoading(loading) {
        Utils.showLoading(this.loginButton, loading);
    }

    /**
     * 检查是否已登录
     * 如果已登录则直接跳转到主页面
     */
    checkAlreadyLoggedIn() {
        const currentUser = Utils.storage.get('currentUser');
        if (currentUser) {
            // 已登录，直接跳转
            window.location.href = 'main.html';
        }
    }
}

/**
 * 页面加载完成后初始化
 */
document.addEventListener('DOMContentLoaded', () => {
    // 初始化登录页面
    window.loginPage = new LoginPage();
    
    // 添加页面动画
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});

/**
 * 添加CSS动画样式
 */
const style = document.createElement('style');
style.textContent = `
    .form-group.success input {
        border-color: #27ae60 !important;
        background-color: #f8fff8 !important;
    }
    
    .form-group.error input {
        border-color: #e74c3c !important;
        background-color: #fff8f8 !important;
    }
    
    input:focus {
        outline: none !important;
        box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.2) !important;
    }
`;
document.head.appendChild(style);