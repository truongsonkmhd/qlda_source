import { useEffect, useState } from "react"
import { ItemBase, listenItems, addItem, updateItem, deleteItem } from "@/services/constructionItemService"

export function useConstructionItems() {
    const [items, setItems] = useState<ItemBase[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const unsubscribe = listenItems((data) => {
            setItems(data)
            setLoading(false)
        })
        return () => unsubscribe()
    }, [])

    return {
        items,
        loading,
        addItem,
        updateItem,
        deleteItem,
    }
}
