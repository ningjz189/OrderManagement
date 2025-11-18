/**
 * 主页面脚本
 * 处理页面导航、用户管理、订单功能等核心业务逻辑
 * @author 订单管理系统
 * @version 1.0.0
 */

/**
 * 主应用类
 * 管理整个应用的状态和导航
 */
class MainApp {
    constructor() {
        /**
         * 当前登录用户信息
         * @type {Object|null}
         */
        this.currentUser = null;
        
        /**
         * 页面管理器实例
         * @type {PageManager}
         */
        this.pageManager = null;
        
        /**
         * 数据库管理器实例
         * @type {DatabaseManager}
         */
        this.databaseManager = null;
        
        /**
         * 当前活动页面
         * @type {string}
         */
        this.currentPage = 'dashboard';
        
        this.init();
    }

    /**
     * 初始化主应用
     */
    async init() {
        // 检查用户登录状态
        if (!this.checkUserLogin()) {
            return;
        }
        
        // 初始化组件
        this.initComponents();
        
        // 绑定事件
        this.bindEvents();
        
        // 加载默认页面
        this.navigateTo('dashboard');
    }

    /**
     * 检查用户登录状态
     * @returns {boolean} 是否已登录
     */
    checkUserLogin() {
        this.currentUser = Utils.storage.get('currentUser');
        
        if (!this.currentUser) {
            // 未登录，跳转到登录页
            window.location.href = 'login.html';
            return false;
        }
        
        // 显示用户名
        document.getElementById('username').textContent = this.currentUser.username;
        
        return true;
    }

    /**
     * 初始化各个组件
     */
    initComponents() {
        // 初始化页面管理器
        this.pageManager = new PageManager();
        
        // 初始化数据库管理器
        if (window.electronAPI) {
            this.databaseManager = window.electronAPI.database;
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 侧边栏导航
        document.querySelectorAll('.sidebar-menu a[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.target.dataset.page;
                this.navigateTo(page);
            });
        });

        // 修改密码按钮
        document.getElementById('changePasswordBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.showChangePasswordModal();
        });

        // 退出登录按钮
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });

        // 修改密码模态框
        this.bindModalEvents();
    }

    /**
     * 绑定模态框事件
     */
    bindModalEvents() {
        const modal = document.getElementById('changePasswordModal');
        const form = document.getElementById('changePasswordForm');
        const closeBtn = document.getElementById('closeModal');
        const cancelBtn = document.getElementById('cancelChange');

        // 关闭模态框
        [closeBtn, cancelBtn].forEach(btn => {
            btn.addEventListener('click', () => {
                this.hideChangePasswordModal();
            });
        });

        // 点击模态框外部关闭
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.hideChangePasswordModal();
            }
        });

        // 提交修改密码表单
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleChangePassword(e);
        });
    }

    /**
     * 页面导航
     * @param {string} page - 目标页面
     */
    async navigateTo(page) {
        try {
            // 更新侧边栏活动状态
            this.updateSidebarActive(page);
            
            // 更新页面标题
            this.updatePageTitle(page);
            
            // 加载页面内容
            const content = await this.pageManager.loadPage(page);
            document.getElementById('pageContent').innerHTML = content;
            
            // 执行页面特定的初始化
            this.initializePage(page);
            
            this.currentPage = page;
        } catch (error) {
            console.error('页面导航失败:', error);
            Utils.showNotification('页面加载失败：' + error.message, 'error');
        }
    }

    /**
     * 更新侧边栏活动状态
     * @param {string} page - 当前页面
     */
    updateSidebarActive(page) {
        document.querySelectorAll('.sidebar-menu a').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === page) {
                link.classList.add('active');
            }
        });
    }

    /**
     * 更新页面标题
     * @param {string} page - 当前页面
     */
    updatePageTitle(page) {
        const titles = {
            dashboard: '📊 仪表板',
            'add-order': '➕ 添加订单',
            'order-list': '📋 订单查询',
            statistics: '📈 统计分析'
        };
        
        document.getElementById('pageTitle').textContent = titles[page] || '订单管理系统';
    }

    /**
     * 初始化特定页面
     * @param {string} page - 页面名称
     */
    initializePage(page) {
        switch (page) {
            case 'dashboard':
                this.initDashboard();
                break;
            case 'add-order':
                this.initAddOrder();
                break;
            case 'order-list':
                this.initOrderList();
                break;
            case 'statistics':
                this.initStatistics();
                break;
        }
    }

    /**
     * 初始化订单列表页面
     */
    async initOrderList() {
        try {
            // 绑定搜索事件
            this.bindOrderListEvents();
            
            // 加载订单数据
            await this.loadOrders();
            
        } catch (error) {
            console.error('初始化订单列表失败:', error);
            Utils.showNotification('加载订单列表失败', 'error');
        }
    }

    /**
     * 绑定订单列表页面事件
     */
    bindOrderListEvents() {
        // 搜索按钮事件
        const searchBtn = document.getElementById('searchBtn');
        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                this.loadOrders();
            });
        }

        // 重置按钮事件
        const resetBtn = document.getElementById('resetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                document.getElementById('searchBatchNumber').value = '';
                document.getElementById('searchStyleNumber').value = '';
                document.getElementById('searchCustomer').value = '';
                document.getElementById('searchStatus').value = '';
                this.loadOrders();
            });
        }

        // 搜索框回车事件
        ['searchBatchNumber', 'searchStyleNumber', 'searchCustomer'].forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        this.loadOrders();
                    }
                });
            }
        });
    }

    /**
     * 加载订单数据
     */
    async loadOrders() {
        try {
            // 获取搜索条件
            const filters = {
                batchNumber: document.getElementById('searchBatchNumber')?.value || '',
                styleNumber: document.getElementById('searchStyleNumber')?.value || '',
                customer: document.getElementById('searchCustomer')?.value || '',
                status: document.getElementById('searchStatus')?.value || ''
            };

            // 获取订单数据
            let orders = [];
            if (window.electronAPI) {
                orders = await window.electronAPI.invoke('orders:get-list', filters);
            } else {
                // 开发环境下的模拟数据
                orders = this.getMockOrders();
            }

            // 渲染订单列表
            this.renderOrderList(orders);
            
        } catch (error) {
            console.error('加载订单失败:', error);
            Utils.showNotification('加载订单失败', 'error');
        }
    }

    /**
     * 获取模拟订单数据（开发环境使用）
     * @returns {Array} 订单列表
     */
    getMockOrders() {
        return [
            {
                id: 1,
                BatchNumber: 'B2024001',
                StyleNumber: 'S001',
                Customer: '客户A',
                OrderQuantity: 100,
                ActualQuantity: 98,
                UnitPrice: 50.00,
                Status: 'completed',
                PaymentStatus: 'paid',
                CreatedAt: new Date().toISOString(),
                TotalAmount: 4900.00
            },
            {
                id: 2,
                BatchNumber: 'B2024002',
                StyleNumber: 'S002',
                Customer: '客户B',
                OrderQuantity: 200,
                ActualQuantity: 195,
                UnitPrice: 35.50,
                Status: 'processing',
                PaymentStatus: 'partial',
                CreatedAt: new Date(Date.now() - 86400000).toISOString(),
                TotalAmount: 6922.50
            },
            {
                id: 3,
                BatchNumber: 'B2024003',
                StyleNumber: 'S003',
                Customer: '客户C',
                OrderQuantity: 150,
                ActualQuantity: 0,
                UnitPrice: 42.00,
                Status: 'pending',
                PaymentStatus: 'unpaid',
                CreatedAt: new Date(Date.now() - 172800000).toISOString(),
                TotalAmount: 0.00
            }
        ];
    }

    /**
     * 渲染订单列表
     * @param {Array} orders - 订单数据
     */
    renderOrderList(orders) {
        const tbody = document.getElementById('orderTableBody');
        if (!tbody) return;

        if (orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" style="text-align: center;">暂无数据</td></tr>';
            return;
        }

        const rows = orders.map(order => `
            <tr>
                <td>${order.BatchNumber}</td>
                <td>${order.StyleNumber}</td>
                <td>${order.Customer || '-'}</td>
                <td>${order.OrderQuantity}</td>
                <td>${order.ActualQuantity}</td>
                <td>${Utils.formatCurrency(order.UnitPrice)}</td>
                <td><span class="status status-${order.Status}">${this.getStatusText(order.Status)}</span></td>
                <td><span class="payment-status payment-${order.PaymentStatus}">${this.getPaymentStatusText(order.PaymentStatus)}</span></td>
                <td>${Utils.formatDate(order.CreatedAt)}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="window.mainApp.viewOrder(${order.id})">查看</button>
                    <button class="btn btn-sm btn-secondary" onclick="window.mainApp.editOrder(${order.id})">编辑</button>
                </td>
            </tr>
        `).join('');

        tbody.innerHTML = rows;
    }

    /**
     * 获取付款状态文本
     * @param {string} status - 付款状态
     * @returns {string} 状态文本
     */
    getPaymentStatusText(status) {
        const statusMap = {
            unpaid: '未付款',
            partial: '部分付款',
            paid: '已付款'
        };
        return statusMap[status] || status;
    }

    /**
     * 初始化添加订单页面
     */
    async initAddOrder() {
        try {
            // 绑定表单提交事件
            const form = document.getElementById('addOrderForm');
            if (form) {
                form.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    await this.handleAddOrder(e);
                });
            }
            
        } catch (error) {
            console.error('初始化添加订单页面失败:', error);
            Utils.showNotification('加载添加订单页面失败', 'error');
        }
    }

    /**
     * 处理添加订单表单提交
     * @param {Event} event - 表单提交事件
     */
    async handleAddOrder(event) {
        const form = event.target;
        const formData = new FormData(form);
        
        // 验证表单
        const validation = Utils.validateForm(form);
        if (!validation.valid) {
            const firstError = Object.values(validation.errors)[0];
            Utils.showNotification(firstError, 'error');
            return;
        }

        try {
            // 构建订单数据
            const orderData = {
                BatchNumber: formData.get('batchNumber'),
                StyleNumber: formData.get('styleNumber'),
                Customer: formData.get('customer'),
                OrderQuantity: parseInt(formData.get('orderQuantity')),
                ActualQuantity: parseInt(formData.get('actualQuantity')),
                UnitPrice: parseFloat(formData.get('unitPrice')),
                Status: formData.get('status') || 'pending',
                PaymentStatus: formData.get('paymentStatus') || 'unpaid',
                Remark: formData.get('remark'),
                CreatedAt: new Date().toISOString(),
                CreatedBy: this.currentUser.username
            };

            // 计算总金额
            orderData.TotalAmount = orderData.ActualQuantity * orderData.UnitPrice;

            // 保存订单
            let result;
            if (window.electronAPI) {
                result = await window.electronAPI.invoke('orders:add', orderData);
            } else {
                // 开发环境下的模拟操作
                result = { success: true, message: '订单添加成功' };
                console.log('模拟添加订单:', orderData);
            }

            if (result.success) {
                Utils.showNotification('订单添加成功', 'success');
                form.reset();
                
                // 可选：添加成功后跳转到订单列表页面
                setTimeout(() => {
                    this.navigateTo('order-list');
                }, 1500);
            } else {
                Utils.showNotification(result.message || '订单添加失败', 'error');
            }
            
        } catch (error) {
            console.error('添加订单失败:', error);
            Utils.showNotification('订单添加失败：' + (error.message || '未知错误'), 'error');
        }
    }

    /**
     * 初始化统计页面
     */
    async initStatistics() {
        try {
            // 加载统计数据
            await this.loadStatistics();
            
        } catch (error) {
            console.error('初始化统计页面失败:', error);
            Utils.showNotification('加载统计页面失败', 'error');
        }
    }

    /**
     * 加载统计数据
     */
    async loadStatistics() {
        try {
            // 获取统计数据
            let statistics = {};
            if (window.electronAPI) {
                statistics = await window.electronAPI.invoke('orders:get-statistics');
            } else {
                // 开发环境下的模拟数据
                statistics = {
                    statusDistribution: {
                        pending: 45,
                        processing: 32,
                        completed: 98,
                        cancelled: 5
                    },
                    monthlyTrend: [
                        { month: '1月', orders: 45 },
                        { month: '2月', orders: 52 },
                        { month: '3月', orders: 38 },
                        { month: '4月', orders: 65 },
                        { month: '5月', orders: 72 },
                        { month: '6月', orders: 58 }
                    ]
                };
            }

            // 渲染图表
            this.renderCharts(statistics);
            
        } catch (error) {
            console.error('加载统计数据失败:', error);
            Utils.showNotification('加载统计数据失败', 'error');
        }
    }

    /**
     * 渲染图表
     * @param {Object} statistics - 统计数据
     */
    renderCharts(statistics) {
        // 状态分布饼图
        this.renderStatusChart(statistics.statusDistribution);
        
        // 月度趋势柱状图
        this.renderTrendChart(statistics.monthlyTrend);
    }

    /**
     * 渲染状态分布图
     * @param {Object} statusData - 状态分布数据
     */
    renderStatusChart(statusData) {
        const canvas = document.getElementById('statusChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const data = [
            { label: '待处理', value: statusData.pending || 0, color: '#ff9800' },
            { label: '处理中', value: statusData.processing || 0, color: '#2196f3' },
            { label: '已完成', value: statusData.completed || 0, color: '#4caf50' },
            { label: '已取消', value: statusData.cancelled || 0, color: '#f44336' }
        ];

        // 简单的饼图实现
        this.drawSimplePieChart(ctx, canvas, data);
    }

    /**
     * 渲染趋势图
     * @param {Array} trendData - 趋势数据
     */
    renderTrendChart(trendData) {
        const canvas = document.getElementById('trendChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // 简单的柱状图实现
        this.drawSimpleBarChart(ctx, canvas, trendData);
    }

    /**
     * 绘制简单饼图
     * @param {CanvasRenderingContext2D} ctx - 绘图上下文
     * @param {HTMLCanvasElement} canvas - 画布元素
     * @param {Array} data - 图表数据
     */
    drawSimplePieChart(ctx, canvas, data) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 20;
        
        const total = data.reduce((sum, item) => sum + item.value, 0);
        if (total === 0) return;

        let currentAngle = -Math.PI / 2;
        
        data.forEach(item => {
            const sliceAngle = (item.value / total) * 2 * Math.PI;
            
            // 绘制扇形
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = item.color;
            ctx.fill();
            
            // 绘制标签
            const labelAngle = currentAngle + sliceAngle / 2;
            const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
            const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
            
            ctx.fillStyle = 'white';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`${item.label}: ${item.value}`, labelX, labelY);
            
            currentAngle += sliceAngle;
        });
    }

    /**
     * 绘制简单柱状图
     * @param {CanvasRenderingContext2D} ctx - 绘图上下文
     * @param {HTMLCanvasElement} canvas - 画布元素
     * @param {Array} data - 图表数据
     */
    drawSimpleBarChart(ctx, canvas, data) {
        const padding = 40;
        const chartWidth = canvas.width - padding * 2;
        const chartHeight = canvas.height - padding * 2;
        
        const maxValue = Math.max(...data.map(item => item.orders));
        const barWidth = chartWidth / data.length * 0.8;
        const barSpacing = chartWidth / data.length * 0.2;
        
        // 绘制坐标轴
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, canvas.height - padding);
        ctx.lineTo(canvas.width - padding, canvas.height - padding);
        ctx.stroke();
        
        // 绘制柱状图
        data.forEach((item, index) => {
            const barHeight = (item.orders / maxValue) * chartHeight;
            const x = padding + index * (barWidth + barSpacing) + barSpacing / 2;
            const y = canvas.height - padding - barHeight;
            
            // 绘制柱子
            ctx.fillStyle = '#2196f3';
            ctx.fillRect(x, y, barWidth, barHeight);
            
            // 绘制标签
            ctx.fillStyle = '#333';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(item.month, x + barWidth / 2, canvas.height - padding + 20);
            ctx.fillText(item.orders.toString(), x + barWidth / 2, y - 5);
        });
    }

    /**
     * 查看订单详情
     * @param {number} orderId - 订单ID
     */
    async viewOrder(orderId) {
        try {
            let order;
            if (window.electronAPI) {
                order = await window.electronAPI.invoke('orders:get-by-id', orderId);
            } else {
                // 开发环境下的模拟数据
                order = this.getMockOrders().find(o => o.id === orderId);
            }

            if (order) {
                // 显示订单详情（可以扩展为模态框或新页面）
                alert(`订单详情：\n批次号：${order.BatchNumber}\n款号：${order.StyleNumber}\n客户：${order.Customer || '无'}\n数量：${order.OrderQuantity}\n状态：${this.getStatusText(order.Status)}`);
            }
            
        } catch (error) {
            console.error('查看订单失败:', error);
            Utils.showNotification('查看订单失败', 'error');
        }
    }

    /**
     * 编辑订单
     * @param {number} orderId - 订单ID
     */
    async editOrder(orderId) {
        Utils.showNotification('编辑功能开发中...', 'info');
        // 这里可以实现编辑订单的逻辑
    }

    /**
     * 初始化仪表板页面
     */
    async initDashboard() {
        try {
            // 获取订单统计信息
            const stats = await this.getOrderStatistics();
            
            // 渲染统计卡片
            const dashboardHTML = `
                <div class="dashboard-stats">
                    <div class="stat-card">
                        <div class="stat-icon">📊</div>
                        <div class="stat-content">
                            <h3>总订单数</h3>
                            <p class="stat-number">${stats.totalOrders || 0}</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">✅</div>
                        <div class="stat-content">
                            <h3>已完成订单</h3>
                            <p class="stat-number">${stats.completedOrders || 0}</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">⏳</div>
                        <div class="stat-content">
                            <h3>待处理订单</h3>
                            <p class="stat-number">${stats.pendingOrders || 0}</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">💰</div>
                        <div class="stat-content">
                            <h3>总收入</h3>
                            <p class="stat-number">${Utils.formatCurrency(stats.totalRevenue || 0)}</p>
                        </div>
                    </div>
                </div>
                <div class="dashboard-recent">
                    <h3>最近订单</h3>
                    <div id="recentOrders" class="recent-orders">
                        <!-- 最近订单列表 -->
                    </div>
                </div>
            `;
            
            document.getElementById('pageContent').innerHTML = dashboardHTML;
            
            // 加载最近订单
            await this.loadRecentOrders();
            
        } catch (error) {
            console.error('初始化仪表板失败:', error);
            Utils.showNotification('加载仪表板数据失败', 'error');
        }
    }

    /**
     * 获取订单统计信息
     * @returns {Promise<Object>} 统计信息
     */
    async getOrderStatistics() {
        if (window.electronAPI) {
            return await window.electronAPI.invoke('orders:get-statistics');
        } else {
            // 模拟数据
            return {
                totalOrders: 156,
                completedOrders: 98,
                pendingOrders: 45,
                paidOrders: 87,
                totalRevenue: 125800
            };
        }
    }

    /**
     * 加载最近订单
     */
    async loadRecentOrders() {
        try {
            const orders = await this.getRecentOrders(5);
            const ordersHTML = orders.map(order => `
                <div class="order-item">
                    <div class="order-info">
                        <span class="order-batch">批次: ${order.BatchNumber}</span>
                        <span class="order-style">款号: ${order.StyleNumber}</span>
                        <span class="order-status status-${order.Status}">${this.getStatusText(order.Status)}</span>
                    </div>
                    <div class="order-date">${Utils.formatDate(order.CreatedAt)}</div>
                </div>
            `).join('');
            
            document.getElementById('recentOrders').innerHTML = ordersHTML;
        } catch (error) {
            console.error('加载最近订单失败:', error);
        }
    }

    /**
     * 获取最近订单
     * @param {number} limit - 限制数量
     * @returns {Promise<Array>} 订单列表
     */
    async getRecentOrders(limit = 5) {
        if (window.electronAPI) {
            const orders = await window.electronAPI.invoke('orders:get-list', { limit });
            return orders.slice(0, limit);
        } else {
            // 模拟数据
            return [
                {
                    BatchNumber: 'B2024001',
                    StyleNumber: 'S001',
                    Status: 'completed',
                    CreatedAt: new Date().toISOString()
                },
                {
                    BatchNumber: 'B2024002',
                    StyleNumber: 'S002',
                    Status: 'pending',
                    CreatedAt: new Date().toISOString()
                }
            ];
        }
    }

    /**
     * 获取状态文本
     * @param {string} status - 状态值
     * @returns {string} 状态文本
     */
    getStatusText(status) {
        const statusMap = {
            pending: '待处理',
            processing: '处理中',
            completed: '已完成',
            cancelled: '已取消'
        };
        return statusMap[status] || status;
    }

    /**
     * 显示修改密码模态框
     */
    showChangePasswordModal() {
        document.getElementById('changePasswordModal').style.display = 'block';
        document.getElementById('oldPassword').focus();
    }

    /**
     * 隐藏修改密码模态框
     */
    hideChangePasswordModal() {
        document.getElementById('changePasswordModal').style.display = 'none';
        document.getElementById('changePasswordForm').reset();
    }

    /**
     * 处理修改密码
     * @param {Event} event - 表单提交事件
     */
    async handleChangePassword(event) {
        const oldPassword = document.getElementById('oldPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // 验证输入
        if (!oldPassword || !newPassword || !confirmPassword) {
            Utils.showNotification('请填写所有密码字段', 'error');
            return;
        }
        
        if (newPassword !== confirmPassword) {
            Utils.showNotification('新密码与确认密码不一致', 'error');
            return;
        }
        
        if (newPassword.length < 6) {
            Utils.showNotification('新密码长度至少为6位', 'error');
            return;
        }
        
        try {
            if (window.electronAPI) {
                const result = await window.electronAPI.invoke('user:change-password', {
                    username: this.currentUser.username,
                    oldPassword: oldPassword,
                    newPassword: newPassword
                });
                
                if (result.success) {
                    Utils.showNotification('密码修改成功', 'success');
                    this.hideChangePasswordModal();
                } else {
                    Utils.showNotification(result.message || '密码修改失败', 'error');
                }
            } else {
                // 开发环境下的模拟操作
                Utils.showNotification('密码修改成功', 'success');
                this.hideChangePasswordModal();
            }
        } catch (error) {
            console.error('修改密码失败:', error);
            Utils.showNotification('密码修改失败：' + (error.message || '未知错误'), 'error');
        }
    }

    /**
     * 退出登录
     */
    logout() {
        if (confirm('确定要退出登录吗？')) {
            // 清除用户信息
            Utils.storage.remove('currentUser');
            
            // 跳转到登录页
            window.location.href = 'login.html';
        }
    }
}

/**
 * 页面管理器类
 * 负责加载和管理不同的页面内容
 */
class PageManager {
    constructor() {
        this.pages = {
            dashboard: this.getDashboardPage(),
            'add-order': this.getAddOrderPage(),
            'order-list': this.getOrderListPage(),
            statistics: this.getStatisticsPage()
        };
    }

    /**
     * 加载页面
     * @param {string} pageName - 页面名称
     * @returns {Promise<string>} 页面HTML内容
     */
    async loadPage(pageName) {
        if (this.pages[pageName]) {
            return this.pages[pageName];
        }
        return '<div class="error">页面不存在</div>';
    }

    /**
     * 获取仪表板页面
     * @returns {string} 页面HTML
     */
    getDashboardPage() {
        return `
            <div class="dashboard-stats">
                <div class="stat-card">
                    <div class="stat-icon">📊</div>
                    <div class="stat-content">
                        <h3>总订单数</h3>
                        <p class="stat-number">加载中...</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">✅</div>
                    <div class="stat-content">
                        <h3>已完成订单</h3>
                        <p class="stat-number">加载中...</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">⏳</div>
                    <div class="stat-content">
                        <h3>待处理订单</h3>
                        <p class="stat-number">加载中...</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">💰</div>
                    <div class="stat-content">
                        <h3>总收入</h3>
                        <p class="stat-number">加载中...</p>
                    </div>
                </div>
            </div>
            <div class="dashboard-recent">
                <h3>最近订单</h3>
                <div id="recentOrders" class="recent-orders">
                    <p>加载中...</p>
                </div>
            </div>
        `;
    }

    /**
     * 获取添加订单页面
     * @returns {string} 页面HTML
     */
    getAddOrderPage() {
        return `
            <div class="page-header">
                <h2>添加新订单</h2>
            </div>
            <form id="addOrderForm" class="order-form">
                <div class="form-row">
                    <div class="form-group">
                        <label for="batchNumber">批次号 *</label>
                        <input type="text" id="batchNumber" name="batchNumber" required>
                    </div>
                    <div class="form-group">
                        <label for="styleNumber">款号 *</label>
                        <input type="text" id="styleNumber" name="styleNumber" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="customer">客户</label>
                        <input type="text" id="customer" name="customer">
                    </div>
                    <div class="form-group">
                        <label for="orderQuantity">订单数量 *</label>
                        <input type="number" id="orderQuantity" name="orderQuantity" required min="1">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="actualQuantity">实际数量 *</label>
                        <input type="number" id="actualQuantity" name="actualQuantity" required min="0">
                    </div>
                    <div class="form-group">
                        <label for="unitPrice">单价 *</label>
                        <input type="number" id="unitPrice" name="unitPrice" required min="0" step="0.01">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="status">状态</label>
                        <select id="status" name="status">
                            <option value="pending">待处理</option>
                            <option value="processing">处理中</option>
                            <option value="completed">已完成</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="paymentStatus">付款状态</label>
                        <select id="paymentStatus" name="paymentStatus">
                            <option value="unpaid">未付款</option>
                            <option value="partial">部分付款</option>
                            <option value="paid">已付款</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label for="remark">备注</label>
                    <textarea id="remark" name="remark" rows="3"></textarea>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">保存订单</button>
                    <button type="reset" class="btn btn-secondary">重置</button>
                </div>
            </form>
        `;
    }

    /**
     * 获取订单列表页面
     * @returns {string} 页面HTML
     */
    getOrderListPage() {
        return `
            <div class="page-header">
                <h2>订单查询</h2>
            </div>
            <div class="search-filters">
                <div class="filter-row">
                    <input type="text" id="searchBatchNumber" placeholder="批次号">
                    <input type="text" id="searchStyleNumber" placeholder="款号">
                    <input type="text" id="searchCustomer" placeholder="客户">
                    <select id="searchStatus">
                        <option value="">所有状态</option>
                        <option value="pending">待处理</option>
                        <option value="processing">处理中</option>
                        <option value="completed">已完成</option>
                    </select>
                    <button id="searchBtn" class="btn btn-primary">搜索</button>
                    <button id="resetBtn" class="btn btn-secondary">重置</button>
                </div>
            </div>
            <div class="order-list-container">
                <table id="orderTable" class="table">
                    <thead>
                        <tr>
                            <th>批次号</th>
                            <th>款号</th>
                            <th>客户</th>
                            <th>订单数量</th>
                            <th>实际数量</th>
                            <th>单价</th>
                            <th>状态</th>
                            <th>付款状态</th>
                            <th>创建时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody id="orderTableBody">
                        <tr>
                            <td colspan="10" style="text-align: center;">暂无数据</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;
    }

    /**
     * 获取统计页面
     * @returns {string} 页面HTML
     */
    getStatisticsPage() {
        return `
            <div class="page-header">
                <h2>统计分析</h2>
            </div>
            <div class="statistics-container">
                <div class="chart-container">
                    <h3>订单状态分布</h3>
                    <canvas id="statusChart"></canvas>
                </div>
                <div class="chart-container">
                    <h3>月度订单趋势</h3>
                    <canvas id="trendChart"></canvas>
                </div>
            </div>
        `;
    }
}

/**
 * 页面加载完成后初始化主应用
 */
document.addEventListener('DOMContentLoaded', () => {
    // 初始化主应用
    window.mainApp = new MainApp();
    
    // 添加页面加载动画
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.3s ease';
        document.body.style.opacity = '1';
    }, 100);
});