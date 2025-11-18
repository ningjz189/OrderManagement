/**
 * 通用JavaScript工具函数库
 * 包含通知显示、表单验证、日期格式化等常用功能
 * @author 订单管理系统
 * @version 1.0.0
 */

/**
 * 显示通知消息
 * @param {string} message - 消息内容
 * @param {string} type - 消息类型 (success, error, info)
 * @param {number} duration - 显示时长(毫秒)
 */
function showNotification(message, type = 'info', duration = 3000) {
    // 移除现有通知
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // 设置样式
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '15px 20px',
        borderRadius: '4px',
        color: 'white',
        fontWeight: '500',
        zIndex: '1001',
        minWidth: '300px',
        maxWidth: '400px',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
        transform: 'translateX(100%)',
        transition: 'transform 0.3s ease'
    });

    document.body.appendChild(notification);

    // 显示动画
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);

    // 自动隐藏
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, duration);
}

/**
 * 显示加载状态
 * @param {HTMLElement} element - 要显示加载状态的元素
 * @param {boolean} show - 是否显示加载状态
 */
function showLoading(element, show = true) {
    if (show) {
        element.classList.add('loading');
        element.disabled = true;
    } else {
        element.classList.remove('loading');
        element.disabled = false;
    }
}

/**
 * 表单验证函数
 * @param {HTMLFormElement} form - 要验证的表单
 * @param {Object} rules - 验证规则
 * @returns {Object} 验证结果 {valid: boolean, errors: Object}
 */
function validateForm(form, rules = {}) {
    const errors = {};
    const formData = new FormData(form);
    
    // 必填字段验证
    const requiredFields = form.querySelectorAll('[required]');
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            const fieldName = field.name || field.id || '字段';
            errors[fieldName] = `${field.placeholder || fieldName}不能为空`;
            field.classList.add('error');
        } else {
            field.classList.remove('error');
            field.classList.add('success');
        }
    });

    // 自定义规则验证
    Object.keys(rules).forEach(fieldName => {
        const field = form.elements[fieldName];
        if (field && rules[fieldName]) {
            const rule = rules[fieldName];
            
            if (rule.required && !field.value.trim()) {
                errors[fieldName] = rule.message || `${fieldName}不能为空`;
            }
            
            if (rule.pattern && !rule.pattern.test(field.value)) {
                errors[fieldName] = rule.message || `${fieldName}格式不正确`;
            }
            
            if (rule.minLength && field.value.length < rule.minLength) {
                errors[fieldName] = rule.message || `${fieldName}最少需要${rule.minLength}个字符`;
            }
            
            if (rule.maxLength && field.value.length > rule.maxLength) {
                errors[fieldName] = rule.message || `${fieldName}最多允许${rule.maxLength}个字符`;
            }
        }
    });

    return {
        valid: Object.keys(errors).length === 0,
        errors: errors
    };
}

/**
 * 格式化日期
 * @param {Date|string} date - 日期对象或日期字符串
 * @param {string} format - 格式模板
 * @returns {string} 格式化后的日期字符串
 */
function formatDate(date, format = 'YYYY-MM-DD') {
    if (!date) return '';
    
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    
    return format
        .replace('YYYY', year)
        .replace('MM', month)
        .replace('DD', day)
        .replace('HH', hours)
        .replace('mm', minutes)
        .replace('ss', seconds);
}

/**
 * 格式化货币
 * @param {number} amount - 金额
 * @param {string} currency - 货币符号
 * @param {number} decimals - 小数位数
 * @returns {string} 格式化后的货币字符串
 */
function formatCurrency(amount, currency = '¥', decimals = 2) {
    if (isNaN(amount)) return `${currency}0.00`;
    
    return `${currency}${Number(amount).toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/**
 * 防抖函数
 * @param {Function} func - 要执行的函数
 * @param {number} wait - 等待时间(毫秒)
 * @returns {Function} 防抖后的函数
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * 节流函数
 * @param {Function} func - 要执行的函数
 * @param {number} limit - 时间限制(毫秒)
 * @returns {Function} 节流后的函数
 */
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * 生成唯一ID
 * @param {string} prefix - ID前缀
 * @returns {string} 唯一ID
 */
function generateId(prefix = 'id') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 深拷贝对象
 * @param {Object} obj - 要拷贝的对象
 * @returns {Object} 拷贝后的对象
 */
function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj.getTime());
    if (obj instanceof Array) return obj.map(item => deepClone(item));
    
    const clonedObj = {};
    for (let key in obj) {
        if (obj.hasOwnProperty(key)) {
            clonedObj[key] = deepClone(obj[key]);
        }
    }
    return clonedObj;
}

/**
 * 获取URL参数
 * @param {string} name - 参数名
 * @returns {string|null} 参数值
 */
function getUrlParam(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

/**
 * 设置URL参数
 * @param {Object} params - 参数对象
 */
function setUrlParams(params) {
    const url = new URL(window.location);
    Object.keys(params).forEach(key => {
        if (params[key] === null || params[key] === undefined) {
            url.searchParams.delete(key);
        } else {
            url.searchParams.set(key, params[key]);
        }
    });
    window.history.replaceState({}, '', url);
}

/**
 * 本地存储操作
 */
const storage = {
    /**
     * 设置本地存储
     * @param {string} key - 键
     * @param {*} value - 值
     */
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.error('本地存储设置失败:', e);
        }
    },

    /**
     * 获取本地存储
     * @param {string} key - 键
     * @param {*} defaultValue - 默认值
     * @returns {*} 存储的值
     */
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.error('本地存储获取失败:', e);
            return defaultValue;
        }
    },

    /**
     * 删除本地存储
     * @param {string} key - 键
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.error('本地存储删除失败:', e);
        }
    },

    /**
     * 清空本地存储
     */
    clear() {
        try {
            localStorage.clear();
        } catch (e) {
            console.error('本地存储清空失败:', e);
        }
    }
};

/**
 * 事件委托
 * @param {HTMLElement} parent - 父元素
 * @param {string} selector - 选择器
 * @param {string} event - 事件类型
 * @param {Function} handler - 事件处理函数
 */
function delegate(parent, selector, event, handler) {
    parent.addEventListener(event, function(e) {
        const targetElement = e.target.closest(selector);
        if (targetElement && parent.contains(targetElement)) {
            handler.call(targetElement, e);
        }
    });
}

/**
 * 等待DOM加载完成
 * @param {Function} callback - 回调函数
 */
function ready(callback) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', callback);
    } else {
        callback();
    }
}

// 导出工具函数
window.Utils = {
    showNotification,
    showLoading,
    validateForm,
    formatDate,
    formatCurrency,
    debounce,
    throttle,
    generateId,
    deepClone,
    getUrlParam,
    setUrlParams,
    storage,
    delegate,
    ready
};