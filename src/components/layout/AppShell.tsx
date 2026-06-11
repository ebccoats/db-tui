import { MenuBar } from "./MenuBar"
import { SplashScreen } from "./SplashScreen"
import { ShortcutBar } from "./ShortcutBar"
import { DataTable } from "../data/DataTable"

export function AppShell() {
    return (
        <div className="container">

            {MenuBar()}
            {ShortcutBar()}

            <div className="main">

                {SplashScreen()}

                {DataTable()}



            </div>
            {/* QUESTION: Should I put the dialog panels in here, or do I create the dialog panel when the button is pressed? Should I keep it as the button triggering the dialog id, or do I change it to be some kind of state machine in the panel frame where it knows what kind of panel to show? */}
        </div>
    )
}