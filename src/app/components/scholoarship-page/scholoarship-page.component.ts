// import { CommonModule } from '@angular/common';
// import { Component } from '@angular/core';
// import { Router } from '@angular/router';
// import { FormsModule, NgForm } from '@angular/forms';
// import { MAT_DIALOG_DATA, MatDialog } from "@angular/material/dialog"
// import { HttpErrorResponse } from "@angular/common/http"
// import { SVITCustomerService } from "src/app/services/svit-customer.service"
// import { MatSnackBar } from "@angular/material/snack-bar"

// interface StudentRegistration {
//   studentName: string;
//   fatherName: string;
//   motherName: string;
//   branch: string;
//   collegeName: string;
//   dateOfBirth: string;
//   studentMobile: string;
//   fatherMobile: string;
//   email: string;
//   doorNumber: string;
//   street: string;
//   landmark: string;
//   village: string;
//   mandal: string;
//   district: string;
// }
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { SVITCustomerService } from 'src/app/services/svit-customer.service';

interface StudentRegistration {
  studentName: string;
  fatherName: string;
  motherName: string;
  branch: string;
  collegeName: string;
  dateOfBirth: string;
  studentMobile: string;
  fatherMobile: string;
  email: string;
  doorNumber: string;
  street: string;
  landmark: string;
  village: string;
  mandal: string;
  district: string;
}

type FlowPage = 'register' | 'success' | 'ticket';

function emptyStudent(): StudentRegistration {
  return {
    studentName: '', fatherName: '', motherName: '', branch: '', collegeName: '',
    dateOfBirth: '', studentMobile: '', fatherMobile: '', email: '', doorNumber: '',
    street: '', landmark: '', village: '', mandal: '', district: '',
  };
}



@Component({
  selector: 'app-scholoarship-page',
  templateUrl: './scholoarship-page.component.html',
  styleUrls: ['./scholoarship-page.component.css']
})
export class ScholoarshipPageComponent {
  readonly branches = ['MPC', 'BiPC', 'CEC', 'HEC', 'Other'];
  readonly today = new Date().toISOString().slice(0, 10);
  page: FlowPage = 'register';
  student: StudentRegistration = emptyStudent();
  confirmedStudent: StudentRegistration | null = null;
  registrationNumber = '';
  lookupRegistrationNumber = '';
  lookupDob = '';
  message = '';
  ticketError = '';
  ticketReady = false;
  submittedAttempt = false;
  ticketAttempted = false;
  isSubmitting = false;

  constructor(private readonly customerService: SVITCustomerService) { }

  showRegistration(event?: Event): void {
    event?.preventDefault();
    if (this.registrationNumber) return;
    this.page = 'register';
  }

  showTicketLookup(): void {
    this.ticketError = '';
    this.ticketReady = false;
    this.ticketAttempted = false;
    this.page = 'ticket';
  }
  // openSnackBar(message: string, action: string) {
  //   this.snackBar.open(message, action, {
  //     duration: 3000,
  //     panelClass: "red-snackbar",
  //   });
  // }

  submitRegistration(form: NgForm): void {
    this.submittedAttempt = true;
    this.message = '';
    if (this.isSubmitting) return;
    if (form.invalid) {
      form.form.markAllAsTouched();
      this.message = 'Please complete all required fields with valid details.';
      return;
    }

    const dob = this.student.dateOfBirth.split('-').reverse().join('');
    const payload = {
      studentName: this.student.studentName.trim(),
      fatherName: this.student.fatherName.trim(),
      motherName: this.student.motherName.trim(),
      interBranch: this.student.branch,
      interCollegeName: this.student.collegeName.trim(),
      dateOfBirth: dob,
      studentMobileNumber: this.student.studentMobile.trim(),
      fatherMobileNumber: this.student.fatherMobile.trim(),
      emailId: this.student.email.trim(),
      doorNumber: this.student.doorNumber.trim(),
      street: this.student.street.trim(),
      landmark: this.student.landmark.trim(),
      villageName: this.student.village.trim(),
      mandal: this.student.mandal.trim(),
      district: this.student.district.trim(),
    };

    this.isSubmitting = true;
    this.customerService.showLoader.next(true);
    this.customerService.ScholrshpReg(payload).subscribe({
      next: (response: any) => {
        this.customerService.showLoader.next(false);
        this.isSubmitting = false;
        if (Number(response?.response) !== 3) {
          this.message = response?.message || 'Registration failed. Please try again.';
          return;
        }

        // this.confirmedStudent = { ...this.student };
        // this.registrationNumber = "" + response.userID,

        this.confirmedStudent = {
          ...this.student,
          studentMobile: String(
            response?.studentMobileNumber || this.student.studentMobile
          )
        };

        this.registrationNumber = String(response?.userID || '');

        this.lookupRegistrationNumber = this.confirmedStudent.studentMobile;
        this.lookupDob = this.confirmedStudent.dateOfBirth;
        this.message = response?.message || 'Registration successful.';
        this.page = 'success';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: (error: HttpErrorResponse) => {
        this.customerService.showLoader.next(false);
        this.isSubmitting = false;
        this.message = error.error?.message || 'Unable to submit registration. Please try again.';
      },
    });
  }

  // findTicket(form: NgForm): void {

  //   this.ticketAttempted = true;
  //   this.ticketError = '';
  //   this.ticketReady = false;

  //   if (form.invalid || this.isSubmitting) {
  //     form.form.markAllAsTouched();
  //     return;
  //   }

  //   const enteredMobile = String(this.lookupRegistrationNumber || '').trim();

  //   // Same DOB conversion used during registration
  //   const enteredDob = this.lookupDob.split('-').reverse().join('');

  //   const payload = {
  //     studentMobileNumber: enteredMobile,
  //     dateOfBirth: enteredDob
  //   };

  //   console.log('Hall Ticket Request Payload:', payload);

  //   this.isSubmitting = true;
  //   this.customerService.showLoader.next(true);


  //   this.customerService.DownldHallTkt(payload).subscribe({

  //     next: (response: any) => {

  //       this.customerService.showLoader.next(false);
  //       this.isSubmitting = false;

  //       console.log('Hall Ticket Response:', response);

  //       if (Number(response?.response) !== 3) {
  //         this.ticketError =
  //           response?.message || 'Student details not found.';
  //         return;
  //       }

  //       // Capture student details returned by API
  //       // const data = response?.data || response?.studentDetails || response;

  //       // this.confirmedStudent = {
  //       //   studentName: data?.studentName || '',
  //       //   fatherName: data?.fatherName || '',
  //       //   motherName: data?.motherName || '',
  //       //   branch: data?.interBranch || data?.branch || '',
  //       //   collegeName: data?.interCollegeName || data?.collegeName || '',
  //       //   dateOfBirth: this.lookupDob,
  //       //   studentMobile: String(
  //       //     data?.studentMobileNumber || enteredMobile
  //       //   ),
  //       //   fatherMobile: data?.fatherMobileNumber || '',
  //       //   email: data?.emailId || '',
  //       //   doorNumber: data?.doorNumber || '',
  //       //   street: data?.street || '',
  //       //   landmark: data?.landmark || '',
  //       //   village: data?.villageName || '',
  //       //   mandal: data?.mandal || '',
  //       //   district: data?.district || ''
  //       // };

  //       // this.registrationNumber = String(response?.userID || '');

  //       this.ticketReady = true;

  //       window.scrollTo({ top: 0, behavior: 'smooth' });
  //     },

  //     error: (error: HttpErrorResponse) => {

  //       this.customerService.showLoader.next(false);
  //       this.isSubmitting = false;

  //       console.error('Hall Ticket API Error:', error);

  //       this.ticketError =
  //         error.error?.message || 'Unable to find student details. Please try again.';
  //     }

  //   });
  // }



  findTicket(form: NgForm): void {

    this.ticketError = '';
    this.ticketReady = false;

    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const payload = {
      studentMobileNumber: this.lookupRegistrationNumber.trim(),
      dateOfBirth: this.lookupDob.split('-').reverse().join('')
    };

    this.isSubmitting = true;

    this.customerService.DownldHallTkt(payload).subscribe({

      next: (response: Blob) => {

        this.isSubmitting = false;

        if (!response || response.size === 0) {
          this.ticketError = 'Hall ticket response is empty.';
          return;
        }

        // Read HTML returned by the API
        response.text().then((html: string) => {

          console.log('Hall Ticket HTML:', html);

          if (!html.includes('<html') && !html.includes('<!DOCTYPE')) {
            this.ticketError = 'Invalid hall ticket response.';
            return;
          }

          // Open hall ticket in a new tab
          const blob = new Blob([html], {
            type: 'text/html;charset=utf-8'
          });

          const blobUrl = window.URL.createObjectURL(blob);

          const newTab = window.open(blobUrl, '_blank');

          if (!newTab) {
            this.ticketError = 'Please allow pop-ups to view your hall ticket.';
            window.URL.revokeObjectURL(blobUrl);
            return;
          }
          
          this.ticketReady = true;
          this.page = 'register';

          // Release URL after the new tab has loaded
          setTimeout(() => {
            window.URL.revokeObjectURL(blobUrl);
          }, 60000);

        });

      },

      error: (error: any) => {

        this.isSubmitting = false;

        console.error('Hall Ticket API Error:', error);

        if (error.error instanceof Blob) {

          error.error.text().then((errorText: string) => {
            try {
              const parsedError = JSON.parse(errorText);
              this.ticketError =
                parsedError.message || 'Invalid Mobile Number or Date of Birth.';
            } catch {
              this.ticketError = 'Unable to retrieve hall ticket.';
            }
          });

        } else {
          this.ticketError =
            error?.error?.message ||
            'Unable to retrieve hall ticket. Please try again.';
        }

      }

    });
  }

 numericOnly(event: KeyboardEvent) {
    const pattern = /^[0-9]*$/;
    if (!pattern.test(event.key)) {
      event.preventDefault(); // Prevent input if it's not a number
    }
  }


}



