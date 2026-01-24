document.addEventListener('DOMContentLoaded', () => {
    // Check Authentication
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }

    // Load User Data
    const userDataStr = localStorage.getItem('currentUser');
    let user = {};
    if (userDataStr) {
        user = JSON.parse(userDataStr);
    } else {
        // Fallback or error
        window.location.href = 'login.html';
        return;
    }

    // Populate UI
    const nameEl = document.querySelector('.profile-name');
    const emailEl = document.querySelector('.profile-email');
    
    // Select input fields for account details form
    const inputNameFirst = document.querySelector('input[value="John"]'); 
    const inputNameLast = document.querySelector('input[value="Doe"]'); // Heuristic selector based on static HTML
    const inputEmail = document.querySelector('input[value="john.doe@example.com"]');

    if (nameEl) nameEl.textContent = user.name || 'User Member';
    if (emailEl) emailEl.textContent = user.email || '';

    // If there are specific elements for Membership, Points, update them
    // The current static profile.html doesn't explicitly show "Membership: Bronze" text in the sidebar, 
    // but I can add it or repurpose an element.
    // The user requirement: "basic info like: name, membership type, points gained for each order, order history"
    
    // Add Membership Badge
    const userInfoDiv = document.querySelector('.profile-user-info');
    if (userInfoDiv) {
        let membershipBadge = document.getElementById('membership-display');
        if (!membershipBadge) {
            membershipBadge = document.createElement('div');
            membershipBadge.id = 'membership-display';
            membershipBadge.style.marginTop = '10px';
            membershipBadge.style.padding = '4px 10px';
            membershipBadge.style.borderRadius = '20px';
            membershipBadge.style.backgroundColor = '#ffd700'; // Gold color default
            membershipBadge.style.color = '#fff';
            membershipBadge.style.textShadow = '0 1px 2px rgba(0,0,0,0.3)';
            membershipBadge.style.fontSize = '12px';
            membershipBadge.style.fontWeight = 'bold';
            membershipBadge.style.display = 'inline-block';
            userInfoDiv.appendChild(membershipBadge);
        }
        
        const type = user.type || 'Bronze';
        membershipBadge.textContent = type + ' Member';
        
        // Color coding
        if (type === 'Bronze') membershipBadge.style.backgroundColor = '#cd7f32';
        else if (type === 'Silver') membershipBadge.style.backgroundColor = '#c0c0c0';
        else if (type === 'Gold') membershipBadge.style.backgroundColor = '#ffd700';
    }

    // Add Points Stat Card
    const statsContainer = document.querySelector('.dashboard-stats');
    if (statsContainer) {
        // Check if points card already exists
        if (!document.getElementById('points-stat-card')) {
            const pointsCard = document.createElement('div');
            pointsCard.className = 'stat-card';
            pointsCard.id = 'points-stat-card';
            pointsCard.innerHTML = `
                <div class="stat-icon"><i class="fa-solid fa-star"></i></div>
                <div class="stat-info">
                    <h4>${user.points || 0}</h4>
                    <p>Loyalty Points</p>
                </div>
            `;
            statsContainer.appendChild(pointsCard);
        }
    }
    
    // Logout Functionality
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        });
    }
});
