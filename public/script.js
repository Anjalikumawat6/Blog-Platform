const API = "/api";

let currentUser = null;
let currentPostId = null;


// =========================
// ELEMENTS
// =========================

const postsGrid =
  document.getElementById("postsGrid");

const loginModal =
  document.getElementById("loginModal");

const registerModal =
  document.getElementById("registerModal");

const postModal =
  document.getElementById("postModal");

const loginBtn =
  document.getElementById("loginBtn");

const registerBtn =
  document.getElementById("registerBtn");

const logoutBtn =
  document.getElementById("logoutBtn");

const welcomeUser =
  document.getElementById("welcomeUser");

const postForm =
  document.getElementById("postForm");

const loginForm =
  document.getElementById("loginForm");

const registerForm =
  document.getElementById("registerForm");


// =========================
// AUTH
// =========================

function getToken() {
  return localStorage.getItem("blogToken");
}


function getSavedUser() {

  const user =
    localStorage.getItem("blogUser");

  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user);
  } catch {
    return null;
  }
}


function saveAuth(token, user) {

  localStorage.setItem(
    "blogToken",
    token
  );

  localStorage.setItem(
    "blogUser",
    JSON.stringify(user)
  );

  currentUser = user;

  updateNavbar();
}


function logout() {

  localStorage.removeItem(
    "blogToken"
  );

  localStorage.removeItem(
    "blogUser"
  );

  currentUser = null;

  updateNavbar();

  alert("Logged out successfully.");

  loadPosts();
}


function updateNavbar() {

  currentUser =
    getSavedUser();

  if (currentUser) {

    welcomeUser.textContent =
      `Hi, ${currentUser.name}`;

    loginBtn.classList.add(
      "hidden"
    );

    registerBtn.classList.add(
      "hidden"
    );

    logoutBtn.classList.remove(
      "hidden"
    );

  } else {

    welcomeUser.textContent = "";

    loginBtn.classList.remove(
      "hidden"
    );

    registerBtn.classList.remove(
      "hidden"
    );

    logoutBtn.classList.add(
      "hidden"
    );

  }

}


// =========================
// MODALS
// =========================

function openModal(modal) {
  modal.classList.add("active");
}


function closeModal(modal) {
  modal.classList.remove("active");
}


loginBtn.addEventListener(
  "click",
  () => {

    openModal(
      loginModal
    );

  }
);


registerBtn.addEventListener(
  "click",
  () => {

    openModal(
      registerModal
    );

  }
);


logoutBtn.addEventListener(
  "click",
  logout
);


document
  .getElementById("closeLogin")
  .addEventListener(
    "click",
    () => {
      closeModal(loginModal);
    }
  );


document
  .getElementById("closeRegister")
  .addEventListener(
    "click",
    () => {
      closeModal(registerModal);
    }
  );


document
  .getElementById("closePost")
  .addEventListener(
    "click",
    () => {
      closeModal(postModal);
    }
  );


document
  .getElementById("switchToRegister")
  .addEventListener(
    "click",
    () => {

      closeModal(
        loginModal
      );

      openModal(
        registerModal
      );

    }
  );


window.addEventListener(
  "click",
  (event) => {

    if (event.target === loginModal) {
      closeModal(loginModal);
    }

    if (event.target === registerModal) {
      closeModal(registerModal);
    }

    if (event.target === postModal) {
      closeModal(postModal);
    }

  }
);


// =========================
// REGISTER
// =========================

registerForm.addEventListener(
  "submit",
  async (event) => {

    event.preventDefault();

    const name =
      document
        .getElementById("registerName")
        .value
        .trim();

    const email =
      document
        .getElementById("registerEmail")
        .value
        .trim();

    const password =
      document
        .getElementById("registerPassword")
        .value;

    const message =
      document
        .getElementById("registerMessage");


    message.textContent =
      "Creating account...";


    try {

      const response =
        await fetch(
          `${API}/register`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body: JSON.stringify({
              name,
              email,
              password
            })
          }
        );


      const data =
        await response.json();


      if (!response.ok) {

        throw new Error(
          data.message ||
          "Registration failed"
        );

      }


      message.textContent =
        "Registration successful!";

      registerForm.reset();


      setTimeout(
        () => {

          closeModal(
            registerModal
          );

          openModal(
            loginModal
          );

        },
        800
      );


    } catch (error) {

      message.textContent =
        error.message;

    }

  }
);


// =========================
// LOGIN
// =========================

loginForm.addEventListener(
  "submit",
  async (event) => {

    event.preventDefault();

    const email =
      document
        .getElementById("loginEmail")
        .value
        .trim();

    const password =
      document
        .getElementById("loginPassword")
        .value;

    const message =
      document
        .getElementById("loginMessage");


    message.textContent =
      "Logging in...";


    try {

      const response =
        await fetch(
          `${API}/login`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body: JSON.stringify({
              email,
              password
            })
          }
        );


      const data =
        await response.json();


      if (!response.ok) {

        throw new Error(
          data.message ||
          "Login failed"
        );

      }


      saveAuth(
        data.token,
        data.user
      );


      message.textContent =
        "Login successful!";


      loginForm.reset();


      setTimeout(
        () => {

          closeModal(
            loginModal
          );

        },
        500
      );


    } catch (error) {

      message.textContent =
        error.message;

    }

  }
);


// =========================
// LOAD POSTS
// =========================

async function loadPosts() {

  postsGrid.innerHTML =
    `<p class="loading">
      Loading posts...
    </p>`;


  try {

    const response =
      await fetch(
        `${API}/posts`
      );


    const posts =
      await response.json();


    if (!response.ok) {

      throw new Error(
        "Failed to load posts"
      );

    }


    renderPosts(posts);


  } catch (error) {

    console.error(error);

    postsGrid.innerHTML =
      `<p class="loading">
        Unable to load posts.
        Please start the server.
      </p>`;

  }

}


// =========================
// RENDER POSTS
// =========================

function renderPosts(posts) {

  if (!posts.length) {

    postsGrid.innerHTML =
      `<p class="loading">
        No posts yet.
        Be the first to publish!
      </p>`;

    return;

  }


  postsGrid.innerHTML =
    posts
      .map(
        (post) =>
          createPostCard(post)
      )
      .join("");

}


function createPostCard(post) {

  const image =
    post.image ||
    "https://images.unsplash.com/photo-1499750310107-5fef28a66643";


  const excerpt =
    post.content.length > 130
      ? post.content.substring(
          0,
          130
        ) + "..."
      : post.content;


  const authorName =
    post.author?.name ||
    "Unknown";


  const date =
    formatDate(
      post.createdAt
    );


  let buttons = `
    <button
      class="view-post-btn"
      onclick="viewPost('${post._id}')"
    >
      Read More
    </button>
  `;


  if (
    currentUser &&
    post.author &&
    post.author._id ===
      currentUser.id
  ) {

    buttons += `
      <button
        class="edit-post-btn"
        onclick="editPost('${post._id}')"
      >
        Edit
      </button>

      <button
        class="delete-post-btn"
        onclick="deletePost('${post._id}')"
      >
        Delete
      </button>
    `;

  }


  return `
    <article class="post-card">

      <img
        src="${escapeHtml(image)}"
        alt="${escapeHtml(post.title)}"
        class="post-image"
        onerror="this.src='https://images.unsplash.com/photo-1499750310107-5fef28a66643'"
      >

      <div class="post-content">

        <h3>
          ${escapeHtml(post.title)}
        </h3>

        <p class="post-excerpt">
          ${escapeHtml(excerpt)}
        </p>

        <div class="post-meta">

          <span>
            By ${escapeHtml(authorName)}
          </span>

          <span>
            ${date}
          </span>

        </div>

        <div class="post-buttons">
          ${buttons}
        </div>

      </div>

    </article>
  `;

}


// =========================
// VIEW POST
// =========================

async function viewPost(id) {

  currentPostId = id;

  try {

    const response =
      await fetch(
        `${API}/posts/${id}`
      );


    const post =
      await response.json();


    if (!response.ok) {

      throw new Error(
        post.message ||
        "Post not found"
      );

    }


    const image =
      post.image ||
      "https://images.unsplash.com/photo-1499750310107-5fef28a66643";


    document.getElementById(
      "postDetails"
    ).innerHTML = `

      <div class="post-details">

        <img
          src="${escapeHtml(image)}"
          class="post-details-image"
          alt="${escapeHtml(post.title)}"
        >

        <h2>
          ${escapeHtml(post.title)}
        </h2>

        <p class="post-details-meta">
          By
          ${escapeHtml(
            post.author?.name ||
            "Unknown"
          )}
          •
          ${formatDate(
            post.createdAt
          )}
        </p>

        <div class="post-details-content">
          ${escapeHtml(
            post.content
          )}
        </div>

      </div>

    `;


    await loadComments(id);

    openModal(
      postModal
    );


  } catch (error) {

    alert(
      error.message
    );

  }

}


// =========================
// LOAD COMMENTS
// =========================

async function loadComments(
  postId
) {

  const commentsList =
    document.getElementById(
      "commentsList"
    );


  commentsList.innerHTML =
    `<p>
      Loading comments...
    </p>`;


  try {

    const response =
      await fetch(
        `${API}/posts/${postId}/comments`
      );


    const comments =
      await response.json();


    if (!response.ok) {

      throw new Error(
        "Failed to load comments"
      );

    }


    if (!comments.length) {

      commentsList.innerHTML =
        `<p>
          No comments yet.
          Be the first to comment!
        </p>`;

      return;

    }


    commentsList.innerHTML =
      comments
        .map(
          (comment) =>
            createComment(
              comment
            )
        )
        .join("");


  } catch (error) {

    commentsList.innerHTML =
      `<p>
        Failed to load comments.
      </p>`;

  }

}


function createComment(
  comment
) {

  let deleteButton =
    "";


  if (
    currentUser &&
    comment.author &&
    comment.author._id ===
      currentUser.id
  ) {

    deleteButton = `
      <button
        class="comment-delete"
        onclick="deleteComment('${comment._id}')"
      >
        Delete comment
      </button>
    `;

  }


  return `

    <div class="comment">

      <div class="comment-top">

        <span class="comment-author">
          ${escapeHtml(
            comment.author?.name ||
            "User"
          )}
        </span>

        <span class="comment-date">
          ${formatDate(
            comment.createdAt
          )}
        </span>

      </div>

      <p class="comment-text">
        ${escapeHtml(
          comment.text
        )}
      </p>

      ${deleteButton}

    </div>

  `;

}


// =========================
// ADD COMMENT
// =========================

document
  .getElementById(
    "commentForm"
  )
  .addEventListener(
    "submit",
    async (event) => {

      event.preventDefault();


      if (!getToken()) {

        closeModal(
          postModal
        );

        openModal(
          loginModal
        );

        return;

      }


      const text =
        document
          .getElementById(
            "commentText"
          )
          .value
          .trim();


      const message =
        document.getElementById(
          "commentMessage"
        );


      if (!text) {
        return;
      }


      try {

        const response =
          await fetch(
            `${API}/posts/${currentPostId}/comments`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${getToken()}`
              },

              body: JSON.stringify({
                text
              })
            }
          );


        const data =
          await response.json();


        if (!response.ok) {

          throw new Error(
            data.message ||
            "Failed to add comment"
          );

        }


        document
          .getElementById(
            "commentText"
          )
          .value = "";


        message.textContent =
          "Comment added!";


        await loadComments(
          currentPostId
        );


        setTimeout(
          () => {
            message.textContent =
              "";
          },
          1500
        );


      } catch (error) {

        message.textContent =
          error.message;

      }

    }
  );


// =========================
// DELETE COMMENT
// =========================

async function deleteComment(
  id
) {

  if (
    !confirm(
      "Delete this comment?"
    )
  ) {
    return;
  }


  try {

    const response =
      await fetch(
        `${API}/comments/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization:
              `Bearer ${getToken()}`
          }
        }
      );


    const data =
      await response.json();


    if (!response.ok) {

      throw new Error(
        data.message ||
        "Failed to delete comment"
      );

    }


    await loadComments(
      currentPostId
    );


  } catch (error) {

    alert(
      error.message
    );

  }

}


// =========================
// CREATE / UPDATE POST
// =========================

postForm.addEventListener(
  "submit",
  async (event) => {

    event.preventDefault();


    if (!getToken()) {

      alert(
        "Please login first."
      );

      openModal(
        loginModal
      );

      return;

    }


    const title =
      document
        .getElementById(
          "postTitle"
        )
        .value
        .trim();


    const content =
      document
        .getElementById(
          "postContent"
        )
        .value
        .trim();


    const image =
      document
        .getElementById(
          "postImage"
        )
        .value
        .trim();


    const editId =
      document
        .getElementById(
          "editPostId"
        )
        .value;


    const message =
      document.getElementById(
        "postMessage"
      );


    const isEditing =
      Boolean(editId);


    try {

      const response =
        await fetch(
          isEditing
            ? `${API}/posts/${editId}`
            : `${API}/posts`,
          {

            method:
              isEditing
                ? "PUT"
                : "POST",

            headers: {

              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${getToken()}`

            },

            body:
              JSON.stringify({
                title,
                content,
                image
              })

          }
        );


      const data =
        await response.json();


      if (!response.ok) {

        throw new Error(
          data.message ||
          "Failed to save post"
        );

      }


      message.textContent =
        isEditing
          ? "Post updated successfully!"
          : "Post published successfully!";


      resetPostForm();


      await loadPosts();


      document
        .getElementById(
          "posts"
        )
        .scrollIntoView({
          behavior: "smooth"
        });


    } catch (error) {

      message.textContent =
        error.message;

    }

  }
);


// =========================
// EDIT POST
// =========================

async function editPost(id) {

  try {

    const response =
      await fetch(
        `${API}/posts/${id}`
      );


    const post =
      await response.json();


    if (!response.ok) {

      throw new Error(
        post.message ||
        "Failed to load post"
      );

    }


    document.getElementById(
      "editPostId"
    ).value = post._id;


    document.getElementById(
      "postTitle"
    ).value = post.title;


    document.getElementById(
      "postContent"
    ).value = post.content;


    document.getElementById(
      "postImage"
    ).value =
      post.image || "";


    document.getElementById(
      "formTitle"
    ).textContent =
      "Edit Post";


    document.getElementById(
      "postSubmitBtn"
    ).textContent =
      "Update Post";


    document
      .getElementById(
        "cancelEditBtn"
      )
      .classList.remove(
        "hidden"
      );


    document
      .getElementById(
        "create"
      )
      .scrollIntoView({
        behavior: "smooth"
      });


  } catch (error) {

    alert(
      error.message
    );

  }

}


// =========================
// DELETE POST
// =========================

async function deletePost(id) {

  if (
    !confirm(
      "Are you sure you want to delete this post?"
    )
  ) {
    return;
  }


  try {

    const response =
      await fetch(
        `${API}/posts/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization:
              `Bearer ${getToken()}`
          }
        }
      );


    const data =
      await response.json();


    if (!response.ok) {

      throw new Error(
        data.message ||
        "Failed to delete post"
      );

    }


    alert(
      "Post deleted successfully!"
    );


    await loadPosts();


  } catch (error) {

    alert(
      error.message
    );

  }

}


// =========================
// CANCEL EDIT
// =========================

document
  .getElementById(
    "cancelEditBtn"
  )
  .addEventListener(
    "click",
    resetPostForm
  );


function resetPostForm() {

  postForm.reset();


  document.getElementById(
    "editPostId"
  ).value = "";


  document.getElementById(
    "formTitle"
  ).textContent =
    "Create New Post";


  document.getElementById(
    "postSubmitBtn"
  ).textContent =
    "Publish Post";


  document
    .getElementById(
      "cancelEditBtn"
    )
    .classList.add(
      "hidden"
    );


  document.getElementById(
    "postMessage"
  ).textContent = "";

}


// =========================
// HELPERS
// =========================

function formatDate(date) {

  return new Date(
    date
  ).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  );

}


function escapeHtml(value) {

  return String(value)
    .replace(
      /&/g,
      "&amp;"
    )
    .replace(
      /</g,
      "&lt;"
    )
    .replace(
      />/g,
      "&gt;"
    )
    .replace(
      /"/g,
      "&quot;"
    )
    .replace(
      /'/g,
      "&#039;"
    );

}


// =========================
// START APP
// =========================

updateNavbar();

loadPosts();