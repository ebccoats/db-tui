

type MenuItem = {
    popoverTarget: string
    hotkey: string
    label: string
}

const menuItems: MenuItem[] = [
    {
        popoverTarget: "database-select",
        hotkey: "\d", 
        label: "database",
    }, 
    {
        popoverTarget: "table-select",
        hotkey: "\t", 
        label: "table",
    }, 
    {
        popoverTarget: "view-select",
        hotkey: "\v", 
        label: "view",
    }, 
    {
        popoverTarget: "query-select",
        hotkey: "\e", 
        label: "edit query",
    }, 
    {
        popoverTarget: "save-select",
        hotkey: "\o", 
        label: "open query",
    }, 
    {
        popoverTarget: "register-select",
        hotkey: "\y", 
        label: "clipboard",
    }, 
    {
        popoverTarget: "help-select",
        hotkey: "\h", 
        label: "help",
    }, 
]


export function MenuBar() {
    return (
        <div className="top" box-="square" shear-="top">
            <div className="header"><span>Menu</span></div>
            <div>
                {menuItems.map((item) => (
                    <button popoverTarget={item.popoverTarget} {...{ "size-" : "small" }}>{item.hotkey} {item.label}</button>
                ))}
            </div>
        </div>
    )

}