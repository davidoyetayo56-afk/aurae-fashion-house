import { useCart } from "../state/cart.jsx";
import { useRef } from "react";
import { HoldConfirmButton } from "../motion/InteractionLayer.jsx";

export default function CartDrawer({ open, onClose }) {
  const { items, setQty, remove, clear, url } = useCart();
  const drag=useRef(null);
  const startDrag=e=>{if(window.innerWidth>760||e.target.closest("button,a,input"))return;const bounds=e.currentTarget.getBoundingClientRect();if(e.clientY-bounds.top>48)return;drag.current={y:e.clientY,time:performance.now()};try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}};
  const moveDrag=e=>{if(!drag.current||window.innerWidth>760)return;const dy=Math.max(0,e.clientY-drag.current.y),resisted=dy<110?dy*.72:79.2+Math.min(72,(dy-110)*.2);e.currentTarget.style.transform=`translateY(${resisted}px)`;};
  const endDrag=e=>{if(!drag.current)return;const dy=Math.max(0,e.clientY-drag.current.y),dt=Math.max(1,performance.now()-drag.current.time),velocity=dy/dt;drag.current=null;e.currentTarget.style.transform="";if(dy>110||velocity>.65)onClose();};
  return <>
    <button className={"drawer-scrim" + (open ? " visible" : "")} type="button" aria-label="Close shopping bag" tabIndex={open ? 0 : -1} onClick={onClose}/>
    <aside className={"drawer" + (open ? " open" : "")} role="dialog" aria-modal={open} aria-hidden={!open} aria-label="Shopping bag" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
      <div className="row">
        <h3>YOUR BAG <span className="cart-items-count">({items.reduce((sum,item) => sum + item.qty, 0)})</span></h3>
        <button className="ghost" type="button" onClick={onClose}>CLOSE ×</button>
      </div>
      <div className="drawer-items">
        {!items.length && <p className="dim cart-empty">Your bag is waiting for its first piece.</p>}
        {items.map((item) => <div className="line" key={item.key}>
          <div className="cart-item-mark" aria-hidden="true"><span>AURAÈ</span></div>
          <div>
            <b>{item.product.name}</b>
            <small>{item.size && item.size !== "One size" ? "Size " + item.size : "One size"} · Qty {item.qty}</small>
            <div className="qty">
              <button type="button" aria-label={"Decrease " + item.product.name + " quantity"} onClick={() => item.qty <= 1 ? remove(item.key) : setQty(item.key,item.qty-1)}>−</button>
              <span>{item.qty}</span>
              <button type="button" aria-label={"Increase " + item.product.name + " quantity"} onClick={() => setQty(item.key,item.qty+1)}>+</button>
              <HoldConfirmButton className="ghost" onConfirm={() => remove(item.key)}>Remove</HoldConfirmButton>
            </div>
          </div>
        </div>)}
      </div>
      <div className="cart-summary">{items.length>0&&<HoldConfirmButton className="clear-bag-confirm" onConfirm={clear}>Clear bag</HoldConfirmButton>}
        <p>We'll confirm current pricing, stock and delivery with you on WhatsApp before you finalise your order.</p>
        <a className={"btn" + (items.length ? "" : " off")} href={items.length ? url : undefined} target="_blank" rel="noreferrer" aria-disabled={!items.length} onClick={(event) => { if (!items.length) event.preventDefault(); }}>SEND BAG TO WHATSAPP <span>↗</span></a>
        <button className="continue-shopping" type="button" onClick={onClose}>Continue exploring</button>
      </div>
    </aside>
  </>;
}
