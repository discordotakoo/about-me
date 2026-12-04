/* Doki — private chat for two people */
(() => {
  "use strict";

  const firebaseConfig = {
    apiKey: "AIzaSyANLwADLZdmvjqsjnLlC2TUyQoFTrIAPfc",
    authDomain: "doki-for-kiana.firebaseapp.com",
    databaseURL: "https://doki-for-kiana-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "doki-for-kiana",
    storageBucket: "doki-for-kiana.firebasestorage.app",
    messagingSenderId: "736535370585",
    appId: "1:736535370585:web:b2fdddadd2752f034c8a48",
    measurementId: "G-V8XZPWJ1ML"
  };

  const allowedUids = new Set([
    "JBpxbZ6DuONUb3fpGOcaYo08FC93",
    "qj5rekgt9yP2e0CsREuNzLoS3ao1"
  ]);

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error("Could not load Firebase."));
      document.head.appendChild(script);
    });
  }

  function addStyles() {
    const style = document.createElement("style");

    style.textContent = `
      #doki-chat-root {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        font-family: Onest, system-ui, sans-serif;
        color: #ffe8f2;
        z-index: 2147483647;
        pointer-events: none;
        transform: none;
        isolation: isolate;
      }

      #doki-chat-root * {
        box-sizing: border-box;
      }

      #doki-chat-launch,
      #doki-chat-panel {
        z-index: 1;
        pointer-events: auto;
      }

      /* Floating icon-only button */
      #doki-chat-launch {
        all: unset;
        position: fixed;
        right: 22px;
        bottom: 22px;
        width: 58px;
        height: 58px;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1px solid rgba(255,190,218,.42);
        border-radius: 50%;
        background: rgba(38,18,30,.96);
        box-shadow:
          0 8px 28px rgba(0,0,0,.42),
          0 0 18px rgba(255,150,195,.16);
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }

      #doki-chat-launch .dc-launch-icon {
        display: block;
        width: 29px;
        height: 29px;
        flex: 0 0 29px;
      }

      #doki-chat-launch:focus-visible {
        outline: 2px solid #f3bfd3;
        outline-offset: 4px;
      }

      /* Chat panel */
      #doki-chat-panel {
        position: fixed;
        right: 22px;
        bottom: 92px;
        width: min(380px, calc(100vw - 28px));
        height: min(570px, calc(100vh - 112px));
        height: min(570px, calc(100dvh - 112px));
        display: none;
        flex-direction: column;
        overflow: hidden;
        border: 1px solid rgba(255,190,218,.25);
        border-radius: 22px;
        background: rgba(20,12,19,.96);
        box-shadow:
          0 18px 60px rgba(0,0,0,.5),
          0 0 35px rgba(255,130,185,.1);
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
      }

      #doki-chat-panel.dc-open {
        display: flex;
      }

      .dc-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 15px 17px;
        border-bottom: 1px solid rgba(255,190,218,.13);
      }

      .dc-heading {
        font-size: 15px;
        font-weight: 700;
      }

      .dc-subtitle {
        margin-top: 3px;
        font-size: 11px;
        color: #c99aaa;
      }

      .dc-close {
        border: 0;
        background: transparent;
        color: #f6c6d9;
        font-size: 23px;
        cursor: pointer;
      }

      .dc-body {
        display: flex;
        flex: 1;
        min-height: 0;
        flex-direction: column;
        padding: 14px;
      }

      .dc-auth {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin: auto 0;
      }

      .dc-auth p {
        font-size: 13px;
        line-height: 1.5;
        color: #d9b7c5;
        margin: 0 0 4px;
      }

      .dc-input {
        width: 100%;
        border: 1px solid rgba(255,190,218,.22);
        border-radius: 12px;
        padding: 12px 13px;
        background: rgba(255,255,255,.055);
        color: #fff0f6;
        outline: none;
        font: inherit;
        font-size: 13px;
      }

      .dc-input:focus {
        border-color: rgba(255,170,205,.65);
      }

      .dc-input::placeholder {
        color: #a98a98;
      }

      .dc-button {
        border: 1px solid rgba(255,190,218,.28);
        border-radius: 12px;
        padding: 11px 14px;
        background: rgba(226,133,170,.2);
        color: #ffe8f2;
        font: 600 13px system-ui, sans-serif;
        cursor: pointer;
      }

      .dc-button:disabled {
        opacity: .5;
        cursor: wait;
      }

      .dc-link {
        border: 0;
        background: none;
        color: #e8a9c2;
        text-decoration: underline;
        font: 12px system-ui, sans-serif;
        cursor: pointer;
        padding: 3px;
      }

      .dc-error {
        min-height: 16px;
        color: #ff9ab9;
        font-size: 12px;
        line-height: 1.4;
      }

      .dc-messages {
        display: flex;
        flex: 1;
        min-height: 0;
        flex-direction: column;
        gap: 9px;
        overflow-y: auto;
        padding: 2px 2px 12px;
        scrollbar-width: thin;
        scrollbar-color: #775064 transparent;
      }

      .dc-message {
        max-width: 86%;
        align-self: flex-start;
        border: 1px solid rgba(255,190,218,.13);
        border-radius: 15px 15px 15px 5px;
        padding: 9px 11px;
        background: rgba(255,255,255,.065);
        overflow-wrap: anywhere;
      }

      .dc-message.dc-mine {
        align-self: flex-end;
        border-color: rgba(255,169,205,.2);
        border-radius: 15px 15px 5px 15px;
        background: rgba(203,112,151,.2);
      }

      .dc-message-text {
        white-space: pre-wrap;
        font-size: 13px;
        line-height: 1.45;
      }

      .dc-message-time {
        margin-top: 5px;
        text-align: right;
        font-size: 10px;
        color: #bd9aa9;
      }

      .dc-compose {
        display: flex;
        gap: 8px;
        padding-top: 10px;
        border-top: 1px solid rgba(255,190,218,.13);
      }

      .dc-compose .dc-input {
        min-width: 0;
        flex: 1;
      }

      .dc-send {
        padding: 0 14px;
      }

      .dc-foot {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 8px;
      }

      .dc-status {
        font-size: 10px;
        color: #bd9aa9;
      }

      @media(max-width:480px) {
        #doki-chat-launch {
          right: 14px;
          bottom: 14px;
        }

        #doki-chat-panel {
          right: 10px;
          bottom: 82px;
          width: calc(100vw - 20px);
          height: min(570px, calc(100dvh - 86px));
        }
      }
    `;

    document.head.appendChild(style);
  }

  function buildUI() {
    const root = document.createElement("div");
    root.id = "doki-chat-root";

    root.innerHTML = `
      <button id="doki-chat-launch" type="button"
        aria-label="Open private chat">

        <svg class="dc-launch-icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false">

          <path
            d="M20.2 11.6a8.2 8.2 0 0 1-12.1 7.2L3 20l1.2-4.8a8.2 8.2 0 1 1 16-3.6Z"
            fill="none"
            stroke="#f3bfd3"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"/>

          <circle cx="8.5" cy="11.7" r=".9" fill="#f3bfd3"/>
          <circle cx="12" cy="11.7" r=".9" fill="#f3bfd3"/>
          <circle cx="15.5" cy="11.7" r=".9" fill="#f3bfd3"/>

        </svg>
      </button>

      <section id="doki-chat-panel" aria-label="Private chat">

        <header class="dc-head">
          <div>
            <div class="dc-heading">♡ just us</div>
            <div class="dc-subtitle">
              a little place for our messages
            </div>
          </div>

          <button class="dc-close" type="button"
            aria-label="Close chat">×</button>
        </header>

        <div class="dc-body">

          <form class="dc-auth" id="dc-auth-form">
            <p>Sign in to our private little space ♡</p>

            <input class="dc-input" id="dc-email"
              type="email"
              placeholder="Email address"
              autocomplete="username"
              required>

            <input class="dc-input" id="dc-password"
              type="password"
              placeholder="Password"
              autocomplete="current-password"
              required>

            <button class="dc-button" id="dc-login" type="submit">
              Sign in ♡
            </button>

            <button class="dc-link" id="dc-reset" type="button">
              Forgot your password?
            </button>

            <div class="dc-error" id="dc-auth-error"
              role="status"></div>
          </form>

          <div id="dc-chat-view"
            style="display:none;flex:1;min-height:0;flex-direction:column">

            <div class="dc-messages" id="dc-messages"
              aria-live="polite"></div>

            <form class="dc-compose" id="dc-compose">
              <input class="dc-input" id="dc-message"
                maxlength="2000"
                placeholder="Write something sweet..."
                autocomplete="off"
                required>

              <button class="dc-button dc-send" id="dc-send"
                type="submit">Send</button>
            </form>

            <div class="dc-foot">
              <span class="dc-status" id="dc-status">
                connected ♡
              </span>

              <button class="dc-link" id="dc-logout" type="button">
                Sign out
              </button>
            </div>
          </div>
        </div>
      </section>
    `;

    document.body.appendChild(root);
    return root;
  }

  function init() {
    addStyles();

    const root = buildUI();
    const $ = (selector) => root.querySelector(selector);

    const panel = $("#doki-chat-panel");
    const launch = $("#doki-chat-launch");
    const authForm = $("#dc-auth-form");
    const authError = $("#dc-auth-error");
    const chatView = $("#dc-chat-view");
    const messagesEl = $("#dc-messages");
    const compose = $("#dc-compose");
    const messageInput = $("#dc-message");
    const sendButton = $("#dc-send");

    let currentUser = null;
    let messagesRef = null;
    let messagesListener = null;

    launch.addEventListener("click", () => {
      panel.classList.toggle("dc-open");

      if (panel.classList.contains("dc-open")) {
        const input = currentUser ? messageInput : $("#dc-email");
        setTimeout(() => input.focus(), 80);
      }
    });

    $(".dc-close").addEventListener("click", () => {
      panel.classList.remove("dc-open");
    });

    function showError(message) {
      authError.textContent = message || "";
    }

    function showSignedIn(signedIn) {
      authForm.style.display = signedIn ? "none" : "flex";
      chatView.style.display = signedIn ? "flex" : "none";
    }

    function stopMessages() {
      if (messagesRef && messagesListener) {
        messagesRef.off("value", messagesListener);
      }

      messagesListener = null;
      messagesRef = null;
    }

    function renderMessages(snapshot) {
      const items = [];

      snapshot.forEach((child) => {
        items.push({ id: child.key, ...child.val() });
      });

      messagesEl.replaceChildren();

      if (!items.length) {
        const empty = document.createElement("div");

        empty.style.cssText =
          "margin:auto;text-align:center;color:#bd9aa9;font-size:12px";

        empty.textContent = "No messages yet. You can say hi ♡";
        messagesEl.appendChild(empty);
      }

      items.forEach((message) => {
        const bubble = document.createElement("div");

        bubble.className = "dc-message" +
          (message.sender === currentUser.uid ? " dc-mine" : "");

        const text = document.createElement("div");
        text.className = "dc-message-text";
        text.textContent =
          typeof message.text === "string" ? message.text : "";

        const time = document.createElement("div");
        time.className = "dc-message-time";

        const date = new Date(
          Number(message.timestamp) || Date.now()
        );

        time.textContent = date.toLocaleString([], {
          hour: "2-digit",
          minute: "2-digit",
          day: "numeric",
          month: "short"
        });

        bubble.append(text, time);
        messagesEl.appendChild(bubble);
      });

      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function startMessages() {
      stopMessages();

      messagesRef = firebase.database()
        .ref("messages")
        .limitToLast(200);

      messagesListener = renderMessages;

      messagesRef.on("value", messagesListener, (error) => {
        $("#dc-status").textContent =
          error.message || "Couldn't load messages.";
      });
    }

    authForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      showError("");

      const button = $("#dc-login");
      button.disabled = true;
      button.textContent = "Signing in...";

      try {
        await firebase.auth().signInWithEmailAndPassword(
          $("#dc-email").value.trim(),
          $("#dc-password").value
        );
      } catch (error) {
        showError(
          error.code === "auth/invalid-credential" ||
          error.code === "auth/wrong-password"
            ? "That email or password doesn't look right."
            : (error.message || "Couldn't sign in. Please try again.")
        );
      } finally {
        button.disabled = false;
        button.textContent = "Sign in ♡";
      }
    });

    $("#dc-reset").addEventListener("click", async () => {
      const email = $("#dc-email").value.trim();

      if (!email) {
        showError("Enter your email address first.");
        return;
      }

      try {
        await firebase.auth().sendPasswordResetEmail(email);
        showError("Password reset email sent ♡ Check your inbox.");
      } catch (error) {
        showError(error.message || "Couldn't send the reset email.");
      }
    });

    $("#dc-logout").addEventListener("click", () => {
      firebase.auth().signOut();
    });

    compose.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!currentUser) return;

      const text = messageInput.value.trim();
      if (!text) return;

      sendButton.disabled = true;

      try {
        await firebase.database().ref("messages").push({
          text: text,
          sender: currentUser.uid,
          timestamp: firebase.database.ServerValue.TIMESTAMP
        });

        messageInput.value = "";
        messageInput.focus();
      } catch (error) {
        $("#dc-status").textContent =
          error.message || "Message couldn't be sent.";
      } finally {
        sendButton.disabled = false;
      }
    });

    return function connectFirebase() {
      firebase.auth().onAuthStateChanged((user) => {
        if (user && !allowedUids.has(user.uid)) {
          currentUser = null;
          stopMessages();
          showSignedIn(false);
          showError("This account isn't allowed in this private chat.");
          firebase.auth().signOut();
          return;
        }

        currentUser = user || null;
        showError("");
        showSignedIn(!!currentUser);

        if (currentUser) {
          startMessages();
        } else {
          stopMessages();
        }
      });
    };
  }

  function whenDomReady(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
    } else {
      callback();
    }
  }

  whenDomReady(() => {
    // Build the launcher immediately. It must remain clickable even if
    // Firebase is slow, blocked, or temporarily unavailable.
    const connectFirebase = init();

    (async () => {
      try {
        await loadScript(
          "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js"
        );
        await loadScript(
          "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js"
        );
        await loadScript(
          "https://www.gstatic.com/firebasejs/10.14.1/firebase-database-compat.js"
        );

        if (!window.firebase) {
          throw new Error("Firebase did not load.");
        }

        if (!firebase.apps.length) {
          firebase.initializeApp(firebaseConfig);
        }

        connectFirebase();
      } catch (error) {
        console.error("[Doki chat]", error);
        const errorBox = document.getElementById("dc-auth-error");
        if (errorBox) {
          errorBox.textContent =
            "Chat is open, but the sign-in service couldn't connect. Please try again later.";
        }
      }
    })();
  });
})();
