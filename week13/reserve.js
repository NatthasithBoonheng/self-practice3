import { loadPlans, getIdDeclared, postDeclare, putDeclare, deleteDeclared ,loadPeriods, loadCurrentTime} from "./reserveManagement.js";
import { initKeycloak, signOut } from "./myLib/keycloak.js";

let studentName = ""
let studentId = ""
let plans = []
let isPeriodOpen = '' //ไว้เช็คว่าจากการ Redom มาเนี่ยมันใน period รึเปล่า ปล.เผื่อไว้ก่อน
let PeriodData = {}
let planId = ""

document.addEventListener("DOMContentLoaded", async () => {
    plans = await loadPlans()
    await periodStatus()
    await login()
    const dropdownPlan = document.getElementById('plan-select')
    plans.forEach(p => dropdownPlan.appendChild(optionEl(p)))
})


function optionEl(plan) {
    const option = document.createElement('option')
    option.className = "ecors-plan-row"
    option.textContent = `${plan.planCode} - ${plan.nameEng}`
    option.value = plan.id
    return option
}

function handleFormBtn(e){
    const declareBtn = document.querySelector('.ecors-button-declare')
    const changeBtn = document.querySelector('.ecors-button-change')

    if(declareBtn){
        if (e.target.value){
            declareBtn.disabled = false
        }else{
            declareBtn.disabled =true
        }
    }
    if(changeBtn){
        if (e.target.value){
            if(e.target.value == planId){
                changeBtn.disabled = true
            }else{
                changeBtn.disabled = false
            }
        }else{
            changeBtn.disabled =true
        }
    }
}

const declareOtp = document.querySelector('.ecors-dropdown-plan')
declareOtp.addEventListener('change', handleFormBtn)

function declaredStatus(declared){
    const declaredPlan = document.querySelector('.ecors-declared-plan')
    const btnDeclare = document.querySelector('.ecors-button-declare')
    const btnForm = document.querySelector('.btnForm')
    const defaultSection = document.querySelector('.ecors-dropdown-plan')
    const localTZ = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (!declared) {
        declaredPlan.textContent = "Not Declared"
        if (btnForm) btnForm.style.display = 'none'
        if(isPeriodOpen){
            btnDeclare.style.display = 'block'
        btnDeclare.disabled = true
        } 
        return
    }
    if (declared.status === "CANCELLED") {
        defaultSection.value = ''
    }
    if(declared.status === "CANCELLED"){
        const status = declared.status === "CANCELLED" ? "Cancelled" : ""
        declaredPlan.textContent = `${status} ${declared.planCode} - ${declared.nameEng} on ${declared.updatedAt} (${localTZ})`
        btnDeclare.style.display = 'block'
        btnDeclare.disabled = true
        if(btnForm){
            btnForm.remove()
        }
        return
    }
    if (declared.status === "DECLARED" || declared && declared.studentId){
        const status = declared.status === "DECLARED" ? "Declared" : ""
        declaredPlan.textContent = `${status} ${declared.planCode} - ${declared.nameEng} on ${declared.updatedAt} (${localTZ})`
        btnDeclare.style.display = 'none'
        if(!btnForm){
            btnElManagement(declared)
            if (declared.status !== "CANCELLED") {
                defaultSection.value = planId
            }else{
                btnForm.style.display = 'flex'
                planId = ''
                defaultSection.value = '';
            }
        }
    }
    // else{
    //     declaredPlan.textContent = "Not Declared"
    //     if(btnForm){
    //         btnForm.style.display = 'none'
    //     }
    //     btnDeclare.style.display = 'block'
    // }
}

async function setDeclared(id){ //จัดการ declare เช่น local time zone
    const getDeclared = await getIdDeclared(id)
    if (getDeclared && getDeclared.status !== "CANCELLED") {
        planId = Number(getDeclared.planId) || ''
    }else{
        planId = ''
    }

    if (!getDeclared) {
        planId = ''
        console.warn(`No declared plan found for student ${id}`);
        declaredStatus(null)
        return
    }

    const localTime = new Date(getDeclared.updatedAt).toLocaleString("en-GB", {
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    })

    const planFilter = plans.filter( p => p.id === Number(getDeclared.planId))
    console.log("planFilter : " , planFilter);

    getDeclared.planCode = planFilter[0].planCode
    getDeclared.nameEng = planFilter[0].nameEng
    getDeclared.updatedAt = localTime

    declaredStatus(getDeclared)
}

// const stdId = 6601000001010 //mock student id
// setDeclared(stdId)

const declareForm = document.querySelector('.declare-form')
declareForm.addEventListener('submit', handleForm)

const okDialog = document.querySelector('.ecors-button-dialog')
const ecorsDialog = document.querySelector('.ecors-dialog')
okDialog.addEventListener('click', () => ecorsDialog.close())

//for sprint 3
function btnElManagement(declared) {

    const form = document.querySelector('.declare-form')
    const btnForm = document.createElement('div')
    btnForm.className = 'btnForm'

    const btnChange = document.createElement('button')
    btnChange.className = 'ecors-button-change'
    btnChange.textContent = 'Change'
    btnChange.type = "button";
    btnChange.addEventListener('click', handleChange)
    btnChange.disabled = true

    const btnCancel = document.createElement('button')
    btnCancel.className = 'ecors-button-cancel'
    btnCancel.textContent = 'Cancel Declaration'
    btnCancel.type = "button";
    btnCancel.addEventListener('click', () => handleCancel(declared))

    btnForm.appendChild(btnChange)
    btnForm.appendChild(btnCancel)
    form.appendChild(btnForm)
}



