import {DatabasePanel, HelpPanel, OpenQueryPanel, QueryPanel, RegistersPanel, TablePanel, ViewPanel } from "./"
import { menuItems } from "../layout/MenuBar"

// do I need a PanelContents type here? What I am struggling with is what do I pass into the "PanelFrame(arg)" to make it know which panel to build? 

export function PanelFrame(panel) {
    <dialog id={panel.id} {...{"container-" : "fill"}} popover>
        {/* THERE HAS TO BE a less painful way of setting custom html props, do I really have to type this stupid {...{"container-" : "fill"}} structure out for this next box?? IT'S A HUGE PAIN IN THE ASS */}
                    <div box-="square" id="content" className="panel" shear-="top">
                        <div className="header">
                            <span>{panel.header}</span>
                            <span>ESC</span>
                        </div>

                        {panel.content}

                    </div>
    </dialog>

}