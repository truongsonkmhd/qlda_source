import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    query,
} from "firebase/firestore"
import { db } from "./FirebaseConfig"

export type Period = string

export type ItemBase = {
    id: string
    work: string
    unit: string
    quantity: number
    unitPrice: number
    period: Period
    kind: "plan" | "actual"
}

const itemCollection = collection(db, "construction_items")

// Lắng nghe realtime thay vì getDocs
export const listenItems = (callback: (items: ItemBase[]) => void) => {
    const q = query(itemCollection)
    return onSnapshot(q, (snapshot) => {
        const items = snapshot.docs.map(
            (d) => ({ ...d.data(), id: d.id } as ItemBase)
        )
        callback(items)
    })
}

export const addItem = async (newItem: Omit<ItemBase, "id">) => {
    await addDoc(itemCollection, newItem)
}

export const updateItem = async (id: string, updated: Partial<ItemBase>) => {
    const itemDoc = doc(db, "construction_items", id)
    await updateDoc(itemDoc, updated)
}

export const deleteItem = async (id: string) => {
    const itemDoc = doc(db, "construction_items", id)
    await deleteDoc(itemDoc)
}
