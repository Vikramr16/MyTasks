
/* =========================================
   MY TASKS - LOCAL DATABASE
   IndexedDB storage manager
========================================= */

const TaskDB = (() => {

    const DB_NAME = "MyTasksDatabase";
    const DB_VERSION = 1;
    const STORE_NAME = "tasks";

    let dbInstance = null;

    // OPEN DATABASE
    function openDatabase() {

        return new Promise((resolve, reject) => {

            if (dbInstance) {
                resolve(dbInstance);
                return;
            }

            if (!window.indexedDB) {
                reject(new Error("IndexedDB is not supported."));
                return;
            }

            const request = indexedDB.open(
                DB_NAME,
                DB_VERSION
            );

            // CREATE DATABASE STRUCTURE
            request.onupgradeneeded = (event) => {

                const db = event.target.result;

                if (!db.objectStoreNames.contains(STORE_NAME)) {

                    const store = db.createObjectStore(
                        STORE_NAME,
                        { keyPath: "id" }
                    );

                    store.createIndex("date", "date", {
                        unique: false
                    });

                    store.createIndex("completed", "completed", {
                        unique: false
                    });

                    store.createIndex("priority", "priority", {
                        unique: false
                    });
                }
            };

            request.onsuccess = () => {

                dbInstance = request.result;

                dbInstance.onversionchange = () => {
                    dbInstance.close();
                    dbInstance = null;
                };

                resolve(dbInstance);
            };

            request.onerror = () => {
                reject(request.error);
            };

            request.onblocked = () => {
                reject(new Error(
                    "Database upgrade blocked. Close other app tabs."
                ));
            };

        });
    }


    // GET OBJECT STORE
    async function getStore(mode) {

        const db = await openDatabase();

        const transaction = db.transaction(
            STORE_NAME,
            mode
        );

        return {
            transaction,
            store: transaction.objectStore(STORE_NAME)
        };
    }


    // ADD OR UPDATE TASK
    async function saveTask(task) {

        const { transaction, store } =
            await getStore("readwrite");

        return new Promise((resolve, reject) => {

            const request = store.put(task);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };

            transaction.onabort = () => {
                reject(transaction.error || new Error(
                    "Could not save task."
                ));
            };

        });
    }


    // GET ALL TASKS
    async function getAllTasks() {

        const { store } = await getStore("readonly");

        return new Promise((resolve, reject) => {

            const request = store.getAll();

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };

        });
    }


    // GET ONE TASK
    async function getTask(id) {

        const { store } = await getStore("readonly");

        return new Promise((resolve, reject) => {

            const request = store.get(id);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };

        });
    }


    // DELETE TASK
    async function deleteTask(id) {

        const { transaction, store } =
            await getStore("readwrite");

        return new Promise((resolve, reject) => {

            const request = store.delete(id);

            request.onsuccess = () => {
                resolve(true);
            };

            request.onerror = () => {
                reject(request.error);
            };

            transaction.onabort = () => {
                reject(transaction.error || new Error(
                    "Could not delete task."
                ));
            };

        });
    }


    // DELETE ALL TASKS
    async function clearAllTasks() {

        const { transaction, store } =
            await getStore("readwrite");

        return new Promise((resolve, reject) => {

            const request = store.clear();

            request.onsuccess = () => {
                resolve(true);
            };

            request.onerror = () => {
                reject(request.error);
            };

            transaction.onabort = () => {
                reject(transaction.error || new Error(
                    "Could not clear tasks."
                ));
            };

        });
    }


    // PUBLIC DATABASE FUNCTIONS
    return {

        openDatabase,
        saveTask,
        getAllTasks,
        getTask,
        deleteTask,
        clearAllTasks

    };

})();

// Make database available to app.js
window.TaskDB = TaskDB;
