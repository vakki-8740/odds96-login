// ===== FIREBASE CONFIGURATION =====
// Replace with your actual Firebase config when deploying

const firebaseConfig = {
    apiKey: "AIzaSyDxdbYaV116lsawyJMTfmuZ9XWK28tIGBM",
    authDomain: "dds69-841f6.firebaseapp.com",
    databaseURL: "https://dds69-841f6-default-rtdb.firebaseio.com",
    projectId: "dds69-841f6",
    storageBucket: "dds69-841f6.firebasestorage.app",
    messagingSenderId: "314217669773",
    appId: "1:314217669773:web:3475c44d3f5df006222ec4"
};

// Demo Firebase implementation using localStorage
// In production, replace with actual Firebase SDK

const DemoFirebase = {
    // Initialize
    init: function() {
        console.log('Firebase Demo initialized');
        console.log('Config:', firebaseConfig);
    },
    
    // Database operations
    database: {
        ref: function(path) {
            return {
                set: function(data) {
                    console.log(`Firebase SET ${path}:`, data);
                    return Promise.resolve();
                },
                push: function(data) {
                    console.log(`Firebase PUSH ${path}:`, data);
                    return Promise.resolve({ key: Date.now().toString() });
                },
                on: function(event, callback) {
                    console.log(`Firebase ON ${path}`);
                    // Return mock data from localStorage
                    const data = localStorage.getItem(`fb_${path}`);
                    if (data) {
                        callback(JSON.parse(data));
                    }
                },
                once: function(event) {
                    return Promise.resolve({
                        val: function() {
                            const data = localStorage.getItem(`fb_${path}`);
                            return data ? JSON.parse(data) : null;
                        }
                    });
                }
            };
        }
    },
    
    // Auth operations
    auth: {
        signInWithEmailAndPassword: function(email, password) {
            console.log('Firebase Auth: signIn', email);
            return Promise.resolve({
                user: {
                    uid: 'demo-user-id',
                    email: email,
                    displayName: 'Demo User'
                }
            });
        },
        createUserWithEmailAndPassword: function(email, password) {
            console.log('Firebase Auth: createUser', email);
            return Promise.resolve({
                user: {
                    uid: 'demo-user-id',
                    email: email,
                    displayName: 'New User'
                }
            });
        },
        signOut: function() {
            console.log('Firebase Auth: signOut');
            return Promise.resolve();
        },
        onAuthStateChanged: function(callback) {
            // Check localStorage for user
            const user = localStorage.getItem('odds96_user');
            callback(user ? JSON.parse(user) : null);
        }
    },
    
    // Storage operations
    storage: {
        ref: function(path) {
            return {
                put: function(file) {
                    console.log(`Firebase STORAGE upload ${path}:`, file.name);
                    return Promise.resolve({
                        ref: {
                            getDownloadURL: function() {
                                return Promise.resolve(URL.createObjectURL(file));
                            }
                        }
                    });
                }
            };
        }
    }
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    DemoFirebase.init();
});

// Expose for global access
window.firebase = DemoFirebase;
