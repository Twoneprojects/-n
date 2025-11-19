// Import our custom CSS
import '../scss/styles.scss'

// ---------------------------
// Basisconfiguratie
// ---------------------------
const API_BASE_URL = 'https://jsonplaceholder.typicode.com';

// DOM referenties
const inputPostId = document.getElementById('ex3_post_id');
const btnLoad = document.getElementById('ex3_btn');
const alertBox = document.getElementById('ex3_status');

const cardPost = document.getElementById('ex3_post_card');
const postTitle = document.getElementById('ex3_title');
const postBody = document.getElementById('ex3_body');

const cardComments = document.getElementById('ex3_comments_card');
const listComments = document.getElementById('ex3_comments_list');
const emptyComments = document.getElementById('ex3_comments_empty');


// ---------------------------
// UI Helper functies
// ---------------------------
function showStatus(message, type = 'secondary') {
    alertBox.textContent = message;
    alertBox.className = `alert alert-${type} mb-3`;
}

function resetDisplay() {
    cardPost.classList.add('d-none');
    cardComments.classList.add('d-none');
    postTitle.textContent = '';
    postBody.textContent = '';
    listComments.innerHTML = '';
    emptyComments.classList.add('d-none');
}

function setLoading(isLoading) {
    btnLoad.disabled = isLoading;
    btnLoad.textContent = isLoading ? 'Laden...' : 'Laad post';
}


// ---------------------------
// API-functies
// ---------------------------
async function fetchPost(id) {
    const response = await fetch(`${API_BASE_URL}/posts/${id}`);

    if (!response.ok) {
        if (response.status === 404) {
            throw new Error(`Post met ID ${id} bestaat niet.`);
        }
        throw new Error(`Fout bij het ophalen van de post (status: ${response.status})`);
    }

    return await response.json();
}

async function fetchComments(id) {
    const response = await fetch(`${API_BASE_URL}/comments?postId=${id}`);

    if (!response.ok) {
        throw new Error(`Fout bij het ophalen van comments (status: ${response.status})`);
    }

    return await response.json();
}


// ---------------------------
// Weergave-functies
// ---------------------------
function renderPost(post) {
    postTitle.textContent = post.title;
    postBody.textContent = post.body;
    cardPost.classList.remove('d-none');
}

function renderComments(comments) {
    cardComments.classList.remove('d-none');
    listComments.innerHTML = '';

    if (comments.length === 0) {
        emptyComments.classList.remove('d-none');
        return;
    }

    comments.forEach(c => {
        const li = document.createElement('li');
        li.className = 'list-group-item';

        li.innerHTML = `
            <h6 class="mb-1 text-primary">${c.name}</h6>
            <p class="small mb-1">${c.body}</p>
            <small class="text-muted">Door: ${c.email}</small>
        `;

        listComments.appendChild(li);
    });
}


// ---------------------------
// Hoofdfunctie volgens opdracht
// ---------------------------
async function loadPostAndComments() {
    const id = parseInt(inputPostId.value, 10);

    // Validatie
    if (isNaN(id) || id < 1) {
        showStatus('❌ Vul een geldig Post ID in (getal > 0).', 'warning');
        resetDisplay();
        return;
    }

    // Loading UI
    resetDisplay();
    setLoading(true);
    showStatus(`⏳ Post ${id} wordt geladen...`, 'info');

    try {
        // Gelijktijdig ophalen
        const [post, comments] = await Promise.all([
            fetchPost(id),
            fetchComments(id)
        ]);

        // Weergave
        renderPost(post);
        renderComments(comments);

        showStatus(`✅ Post geladen! (${comments.length} comments)`, 'success');
    }
    catch (err) {
        showStatus(`🛑 Fout: ${err.message}`, 'danger');
        resetDisplay();
    }
    finally {
        setLoading(false);
    }
}


// ---------------------------
// Event listeners
// ---------------------------
btnLoad.addEventListener('click', loadPostAndComments);

document.addEventListener('DOMContentLoaded', () => {
    resetDisplay();
    showStatus('Voer een post ID in en klik op "Laad post".');
});
